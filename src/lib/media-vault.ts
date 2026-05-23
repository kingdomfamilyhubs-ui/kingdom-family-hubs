
'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Cloudflare R2 Grid via Hybrid Transmission.
 * Implements Fallback Protocol to bypass CORS restrictions in WebViews (AppCreator24).
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getPresignedUrlAction, uploadFileAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Signal to Base64 Orchestrator
 * Optimized with a watchdog timer for low-performance browser engines.
 */
async function signalToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const watchdog = setTimeout(() => {
      reader.abort();
      reject(new Error("Signal capture timed out. Binary buffer limit reached."));
    }, 120000); // 2 Minute Watchdog

    reader.onload = () => {
      clearTimeout(watchdog);
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      clearTimeout(watchdog);
      reject(new Error("Hardware capture failed."));
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Universal Store Protocol
 * Implements a 2-stage dispatch for maximum reliability:
 * 1. Server Relay (Small Files < 4MB): Bypasses browser CORS issues entirely.
 * 2. Direct-to-Grid (Large Files): Uses presigned URLs for 300MB dispatches.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating hybrid dispatch: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // A. PREPARE BINARY PAYLOAD
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      contentType = data.type || (data.name?.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream');
    } else {
      binaryData = new Blob([data], { type: 'application/octet-stream' });
    }

    const fileSizeMB = binaryData.size / (1024 * 1024);
    let cloudUrl = "";

    // B. TRANSMISSION ROUTING
    // Strategy: Small files use the server relay to avoid CORS preflight failures in WebViews.
    if (fileSizeMB < 4.0) {
      console.log(`[VAULT] Using Server Relay Protocol (Size: ${fileSizeMB.toFixed(2)}MB)`);
      const base64 = await signalToBase64(binaryData);
      const relayResult = await uploadFileAction(id, contentType, base64.split(',')[1]);
      
      if (!relayResult.success) {
        throw new Error(relayResult.error || "Relay dispatch failed.");
      }
      cloudUrl = relayResult.publicUrl!;
    } else {
      // Large files use direct upload with presigned URLs
      console.log(`[VAULT] Using Direct Grid Protocol (Size: ${fileSizeMB.toFixed(2)}MB)`);
      try {
        const authResult = await getPresignedUrlAction(id, contentType);
        if (!authResult.success || !authResult.uploadUrl) {
          throw new Error(authResult.error || "Direct authorization failed.");
        }

        const transmission = await fetch(authResult.uploadUrl, {
          method: 'PUT',
          body: binaryData,
          headers: { 'Content-Type': contentType },
          mode: 'cors' // Explicitly handle CORS
        });

        if (!transmission.ok) {
          throw new Error(`Grid transmission rejected: ${transmission.statusText}`);
        }
        cloudUrl = authResult.publicUrl!;
      } catch (fetchError) {
        // FINAL FALLBACK: Attempt relay even if large, in case it's a transient network issue
        console.warn("[VAULT] Direct dispatch failed (CORS?), attempting emergency relay...");
        const base64 = await signalToBase64(binaryData);
        const fallbackResult = await uploadFileAction(id, contentType, base64.split(',')[1]);
        if (!fallbackResult.success) throw fetchError;
        cloudUrl = fallbackResult.publicUrl!;
      }
    }

    // C. REGISTER IN INTERNAL REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2_HYBRID"
    }, { merge: true });

    await addDoc(collection(firestore, "files"), {
      name: id,
      url: cloudUrl,
      createdAt: Date.now()
    });

    RESOLUTION_CACHE.set(id, cloudUrl);
    return cloudUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Dispatch interrupted:", e);
    throw e;
  }
}

/**
 * Retrieves a media asset URL directly from the cloud registry.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  if (!id) return null;
  if (id.startsWith('http') || id.startsWith('data:')) return id;
  if (RESOLUTION_CACHE.has(id)) return RESOLUTION_CACHE.get(id)!;
  if (ACTIVE_RESOLUTIONS.has(id)) return ACTIVE_RESOLUTIONS.get(id)!;

  const resolutionPromise = (async () => {
    try {
      const { firestore } = initializeFirebase();
      const mediaRef = doc(firestore, "media_signals", id);
      const snap = await getDoc(mediaRef);

      if (snap.exists()) {
        const cloudUrl = snap.data().url; 
        if (cloudUrl) {
          RESOLUTION_CACHE.set(id, cloudUrl);
          return cloudUrl;
        }
      }
    } catch (e) {
      console.warn(`[VAULT] Resolution failed for: ${id}`);
    } finally {
      ACTIVE_RESOLUTIONS.delete(id);
    }
    return null;
  })();

  ACTIVE_RESOLUTIONS.set(id, resolutionPromise);
  return resolutionPromise;
}

/**
 * React hook for high-fidelity cloud signal resolution.
 */
export function useResolvedMedia(src: string | undefined) {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!src) {
      setResolvedUrl(undefined);
      return;
    }

    if (src.startsWith('http') || src.startsWith('data:')) {
      setResolvedUrl(src);
      return;
    }

    if (RESOLUTION_CACHE.has(src)) {
      setResolvedUrl(RESOLUTION_CACHE.get(src));
      return;
    }

    let isMounted = true;
    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        const { firestore } = initializeFirebase();
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const cloudUrl = snap.data().url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
              RESOLUTION_CACHE.set(src, cloudUrl);
            }
          }
        });
        return () => unsubscribe();
      }
    });

    return () => { isMounted = false; };
  }, [src]);

  return resolvedUrl;
}

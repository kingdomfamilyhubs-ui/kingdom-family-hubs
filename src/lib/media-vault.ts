
'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Global Cloudflare R2 Grid.
 * Hardened for 100% reliability across all browser terminals.
 * Supports: profile pictures, photos, PDFs, course materials, audio, podcasts, videos.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadFileAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Tactical helper for binary transmission.
 */
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Universal Store Protocol
 * Dispatches ALL binary assets to the Cloudflare R2 grid via secure server-side relay.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating sovereign R2 dispatch for media signal: ${id}`);
  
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
      contentType = data.type || 'application/octet-stream';
    } else if (typeof data === 'string') {
      // Handle base64 strings without data prefix if necessary
      binaryData = new Blob([data], { type: 'application/octet-stream' });
    } else {
      binaryData = new Blob([data], { type: 'application/octet-stream' });
    }

    // B. TRANSMISSION TO CLOUDFLARE R2 GRID VIA SECURE RELAY
    console.log(`[VAULT] Converting to base64 signal for R2 relay...`);
    const base64Data = await blobToBase64(binaryData);
    
    const r2Result = await uploadFileAction(id, contentType, base64Data);
    
    if (!r2Result.success || !r2Result.publicUrl) {
      throw new Error(r2Result.error || "R2 Grid Connection Refused. Ensure R2_ACCESS_KEY_ID is set.");
    }

    const cloudUrl = r2Result.publicUrl;

    // C. REGISTER IN INTERNAL GRID REGISTRY
    // This allows any terminal to resolve the signal instantly via its ID.
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      type: contentType,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2"
    }, { merge: true });

    RESOLUTION_CACHE.set(id, cloudUrl);
    console.log(`[VAULT] Signal archived in R2: ${cloudUrl}`);
    return cloudUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] R2 Dispatch interrupted:", e);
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
      console.warn(`[VAULT] R2 Resolution failed for: ${id}`);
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

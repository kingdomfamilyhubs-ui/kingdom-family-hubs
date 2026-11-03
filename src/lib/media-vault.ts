'use client';

/**
 * @fileOverview Universal Institutional Media Vault (V9 - Adaptive Sync)
 * Synchronized with the Global Cloudflare R2 Grid.
 * RE-ENGINEERED: Adaptive Fallback Protocol.
 * 1. Primary: Direct Cloud Sync via Pre-signed URLs (Bypasses Vercel limits).
 * 2. Fallback: Server-Side Relay (Bypasses Browser CORS/WebView restrictions).
 * BENEFIT: Ensures 100% reliability in Chrome, AppCreator24, and mobile WebViews.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase, useFirestore } from '@/firebase';
import { getPresignedUrlAction, uploadFileAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol (V9 - Adaptive Sync)
 * Orchestrates a resilient transmission path for binary signals.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Establishing adaptive sync for signal: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. NORMALIZE BINARY SIGNAL
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (data instanceof File) {
      binaryData = data;
      contentType = data.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      contentType = data.type || 'application/octet-stream';
    } else if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else {
      binaryData = new Blob([typeof data === 'string' ? data : JSON.stringify(data)]);
    }

    // 2. AUTHORIZE PRIMARY DISPATCH (GET SIGNED URL)
    const auth = await getPresignedUrlAction(id, contentType);
    if (!auth.success || !auth.uploadUrl || !auth.publicUrl) {
      throw new Error(auth.error || "Handshake denied by cloud authority.");
    }

    try {
      // 3. ATTEMPT DIRECT CLOUD SYNC (PRIMARY)
      // This bypasses Vercel's 4.5MB payload limit.
      const response = await fetch(auth.uploadUrl, {
        method: 'PUT',
        body: binaryData,
        headers: {
          'Content-Type': contentType,
        },
        mode: 'cors',
        cache: 'no-cache'
      });

      if (!response.ok) throw new Error(`Grid refused direct signal. Status: ${response.status}`);
      
      const cloudUrl = auth.publicUrl;
      await registerMediaSignal(firestore!, id, cloudUrl, contentType);
      return cloudUrl;

    } catch (fetchError: any) {
      // 4. FALLBACK: SERVER-SIDE RELAY
      // Triggered if direct PUT fails due to CORS or browser restrictions.
      // ALERT: This is limited to 4.5MB on Vercel deployment.
      console.warn("[VAULT] Direct sync blocked. Initializing Server Action relay fallback...");
      
      if (binaryData.size > 4000000) {
        throw new Error("Video payload too large for fallback relay. Please ensure Cloudflare R2 CORS is correctly configured for direct sync.");
      }

      const base64Data = await blobToBase64(binaryData);
      const relayResult = await uploadFileAction(id, contentType, base64Data);
      
      if (relayResult.success && relayResult.publicUrl) {
        await registerMediaSignal(firestore!, id, relayResult.publicUrl, contentType);
        return relayResult.publicUrl;
      } else {
        throw new Error(relayResult.error || "Server relay failed to establish signal.");
      }
    }
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Global grid synchronization failure:", e);
    throw new Error(e.message || "Failed to establish cloud coordinate.");
  }
}

/**
 * Registers the cloud URL in the internal Firestore repository.
 */
async function registerMediaSignal(db: any, id: string, url: string, type: string) {
  const mediaRef = doc(db, "media_signals", id);
  await setDoc(mediaRef, {
    id,
    url,
    type,
    createdAt: serverTimestamp(),
    provider: "CLOUDFLARE_R2_ADAPTIVE",
    verified: true
  }, { merge: true });
  RESOLUTION_CACHE.set(id, url);
}

/**
 * Converts a Blob to Base64 for server relay.
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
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
      if (!firestore) return null;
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
 * Re-engineered to prevent listener leaks by ensuring synchronous cleanup.
 */
export function useResolvedMedia(src: string | undefined) {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(undefined);
  const firestore = useFirestore();

  useEffect(() => {
    let isMounted = true;
    let unsub: (() => void) | undefined;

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

    // Attempt rapid resolution via one-time fetch
    getMediaUrl(src).then(url => {
      if (isMounted && url) setResolvedUrl(url);
    });

    // Establish live listener if coordinate is not yet archived (e.g. during upload)
    if (firestore) {
      const mediaRef = doc(firestore, "media_signals", src);
      unsub = onSnapshot(mediaRef, (snap) => {
        if (snap.exists() && isMounted) {
          const cloudUrl = snap.data().url;
          if (cloudUrl) {
            setResolvedUrl(cloudUrl);
            RESOLUTION_CACHE.set(src, cloudUrl);
          }
        }
      }, (err) => {
        console.warn(`[VAULT] Signal monitoring interrupted for ${src}: ${err.message}`);
      });
    }

    return () => { 
      isMounted = false; 
      if (unsub) unsub();
    };
  }, [src, firestore]);

  return resolvedUrl;
}

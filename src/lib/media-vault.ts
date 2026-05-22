'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Cloudflare R2 Storage Protocol via FormData.
 * Hardened for 100% resilience across all browsers (including AppCreator24).
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadMediaAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol
 * Dispatches a binary payload (Photo, Video, Audio, Doc) to the Cloudflare R2 grid.
 * Utilizes FormData for maximum reliability in hybrid app environments.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating resilient R2 dispatch: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. PREPARE BINARY SIGNAL (FormData)
    const formData = new FormData();
    
    if (typeof data === 'string' && data.startsWith('data:')) {
      // Identity capture (Base64) handling
      const response = await fetch(data);
      const blob = await response.blob();
      formData.append('file', blob, `${id}.jpg`);
    } else if (data instanceof Blob) {
      formData.append('file', data);
    } else {
      const blob = new Blob([data], { type: 'application/octet-stream' });
      formData.append('file', blob);
    }
    
    formData.append('id', id);
    
    // 2. DISPATCH TO CLOUDFLARE R2 GATEWAY
    const result = await uploadMediaAction(formData);
    
    if (!result.success || !result.url) {
      throw new Error(result.error || "R2 Grid transmission failed.");
    }

    const cloudUrl = result.url;

    // 3. REGISTER IN INTERNAL RESOLUTION REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2"
    }, { merge: true });

    // 4. MASTER FILES LOG (Audited Transparency)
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

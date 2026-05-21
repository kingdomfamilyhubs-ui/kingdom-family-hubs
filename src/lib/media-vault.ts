
'use client';

/**
 * @fileOverview Institutional Cloud-Direct Media Vault
 * Re-engineered to bypass local storage and utilize Backblaze B2 as the primary grid repository.
 * Optimized for high-fidelity cloud signal resolution and session-based caching.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToB2 } from '@/app/actions/b2-storage';

/**
 * Session-based resolution cache to prevent redundant network hits
 * while strictly avoiding persistent local storage.
 */
const RESOLUTION_CACHE = new Map<string, Promise<string | null>>();

/**
 * Converts a Blob to a Base64 string for secure Server Action transmission.
 */
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Dispatches a binary payload directly to the Backblaze B2 cloud grid.
 * Local storage is only used as a transient buffer during the transmission phase.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating cloud dispatch for signal: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    let base64: string;
    let contentType: string;

    if (typeof data === 'string') {
      base64 = data;
      contentType = data.split(';')[0]?.split(':')[1] || 'application/octet-stream';
    } else {
      base64 = await blobToBase64(data);
      contentType = data.type || 'application/octet-stream';
    }
    
    // 1. DISPATCH TO BACKBLAZE B2 (Server-Side Gateway)
    const result = await uploadToB2(id, base64, contentType);
    
    if (result.success && result.url) {
      // 2. REGISTER COORDINATE IN GLOBAL REGISTRY
      const mediaRef = doc(firestore, "media_signals", id);
      await setDoc(mediaRef, {
        id,
        url: result.url,
        type: contentType,
        createdAt: serverTimestamp(),
        provider: "BACKBLAZE_B2"
      });

      // 3. Update Session Cache
      RESOLUTION_CACHE.set(id, Promise.resolve(result.url));
      return result.url;
    } else {
      throw new Error(result.error || "B2 Gatekeeper denied access.");
    }
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Cloud synchronization failed:", e);
    throw e;
  }
}

/**
 * Retrieves a media asset URL directly from the cloud registry.
 * Zero dependency on local device storage.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  if (!id) return null;
  if (id.startsWith('http') || id.startsWith('data:')) return id;

  if (RESOLUTION_CACHE.has(id)) return RESOLUTION_CACHE.get(id)!;

  const resolutionPromise = (async () => {
    try {
      const { firestore } = initializeFirebase();
      const mediaRef = doc(firestore, "media_signals", id);
      const snap = await getDoc(mediaRef);

      if (snap.exists()) {
        const cloudUrl = snap.data().url; 
        return cloudUrl || null;
      }
    } catch (e) {
      console.warn(`[VAULT] Failed to resolve cloud signal for: ${id}`);
    }
    return null;
  })();

  RESOLUTION_CACHE.set(id, resolutionPromise);
  return resolutionPromise;
}

/**
 * React hook for high-fidelity cloud signal resolution.
 * Reactively listens for background synchronization completion.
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

    let isMounted = true;
    const { firestore } = initializeFirebase();

    // Check Cache/Registry First
    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // LATE SIGNAL DETECTION: Listen for the coordinate to be established in cloud
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const data = snap.data();
            const cloudUrl = data.url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
              RESOLUTION_CACHE.set(src, Promise.resolve(cloudUrl));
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

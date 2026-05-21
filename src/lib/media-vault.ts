
'use client';

/**
 * @fileOverview Institutional Cloud-Direct Media Vault
 * Re-engineered to bypass local storage and utilize Backblaze B2 as the primary grid repository.
 * Optimized for high-fidelity cloud signal resolution and reactive background synchronization.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToB2 } from '@/app/actions/b2-storage';

/**
 * Session-based resolution cache to prevent redundant network hits.
 * Maps Signal IDs to resolved Cloud URLs.
 */
const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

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
 * Synchronizes the resulting coordinate with the global Firestore registry.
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
      RESOLUTION_CACHE.set(id, result.url);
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
      console.warn(`[VAULT] Failed to resolve cloud signal for: ${id}`);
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

    if (RESOLUTION_CACHE.has(src)) {
      setResolvedUrl(RESOLUTION_CACHE.get(src));
      return;
    }

    let isMounted = true;
    const { firestore } = initializeFirebase();

    // 1. Initial Attempt
    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // 2. LATE SIGNAL DETECTION: Listen for the coordinate in the cloud registry
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const cloudUrl = snap.data().url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
              RESOLUTION_CACHE.set(src, cloudUrl);
            }
          }
        }, (err) => {
          console.error(`[VAULT_WATCHER] Error monitoring ${src}:`, err);
        });
        return () => unsubscribe();
      }
    });

    return () => { isMounted = false; };
  }, [src]);

  return resolvedUrl;
}


'use client';

/**
 * @fileOverview Institutional Cloud-Direct Media Vault
 * Re-engineered for zero local dependence. Every signal is archived 
 * in the connected Backblaze B2 Grid via the Server Action Gateway.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToB2 } from '@/app/actions/b2-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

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
 * Synchronizes coordinates with both 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating cloud dispatch for signal: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    let base64: string;
    let contentType: string;
    let originalName = id;

    if (typeof data === 'string') {
      base64 = data;
      contentType = data.split(';')[0]?.split(':')[1] || 'application/octet-stream';
    } else {
      base64 = await blobToBase64(data);
      contentType = data.type || 'application/octet-stream';
      if ('name' in data) originalName = (data as File).name;
    }
    
    // 1. DISPATCH TO BACKBLAZE B2 (Server Action Gateway)
    const result = await uploadToB2(id, base64, contentType);
    
    if (result.success && result.url) {
      // 2. REGISTER IN GLOBAL RESOLUTION REGISTRY (Reactive UI Support)
      const mediaRef = doc(firestore, "media_signals", id);
      await setDoc(mediaRef, {
        id,
        url: result.url,
        type: contentType,
        createdAt: serverTimestamp(),
        provider: "BACKBLAZE_B2"
      });

      // 3. MASTER FILES LOG (Institutional Audit Trail)
      // As requested: logging to 'files' collection
      await addDoc(collection(firestore, "files"), {
        name: originalName,
        url: result.url,
        createdAt: Date.now(),
        signalId: id
      });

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

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // LATE SIGNAL DETECTION: Monitors registry for background upload completion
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

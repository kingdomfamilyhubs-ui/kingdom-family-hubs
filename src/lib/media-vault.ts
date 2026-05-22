'use client';

/**
 * @fileOverview Institutional Firebase Storage Vault
 * Primary repository for all GIFGC binary assets (Photos, Video, Audio).
 * RESTORED: Native Firebase Web Storage Grid.
 * Synchronized with the 'media_signals' and 'files' master registry.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Converts a base64 or data URL signal into a native Blob for robust cloud dispatch.
 * Hardened to prevent transmission timeouts.
 */
async function signalToBlob(data: string | Blob): Promise<Blob> {
  if (data instanceof Blob) return data;
  try {
    const response = await fetch(data);
    return await response.blob();
  } catch (e) {
    console.error("[VAULT] Signal conversion failed", e);
    throw new Error("Invalid binary signal format.");
  }
}

/**
 * Dispatches a binary payload directly to the Firebase Storage grid.
 * Double-registers coordinates in 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating signal dispatch: ${id}`);
  
  try {
    const { firestore, storage } = initializeFirebase();
    const storageRef = ref(storage, `media/${id}`);
    
    // 1. CONVERT TO NATIVE BLOB FOR TRANSMISSION STABILITY
    const blob = await signalToBlob(data);
    
    // 2. DISPATCH TO FIREBASE STORAGE GRID
    // Uses uploadBytes for superior reliability over uploadString
    const uploadResult = await uploadBytes(storageRef, blob, {
      contentType: blob.type || 'application/octet-stream',
      customMetadata: {
        origin: 'GIFGC_HUB_TERMINAL',
        dispatchId: id
      }
    });
    
    const downloadUrl = await getDownloadURL(uploadResult.ref);

    // 3. REGISTER IN INTERNAL RESOLUTION REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: downloadUrl,
      createdAt: serverTimestamp(),
      provider: "FIREBASE_NATIVE"
    }, { merge: true });

    // 4. MASTER FILES LOG (Audited Transparency as requested)
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: downloadUrl,
      createdAt: Date.now(),
      type: blob.type || 'unknown'
    });

    RESOLUTION_CACHE.set(id, downloadUrl);
    return downloadUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Transmission interrupted:", e);
    if (e.code === 'storage/retry-limit-exceeded') {
      throw new Error("Grid connection timed out. Please check your signal strength and retry.");
    }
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

    setResolvedUrl(undefined);

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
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

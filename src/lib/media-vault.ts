'use client';

/**
 * @fileOverview Institutional Firebase Storage Vault
 * Primary repository for all GIFGC binary assets (Photos, Video, Audio).
 * Synchronized with the 'media_signals' and 'files' master registry.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, uploadString, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Dispatches a binary payload directly to the Firebase Storage grid.
 * Double-registers coordinates in 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating signal dispatch: ${id}`);
  
  try {
    const { firestore, storage } = initializeFirebase();
    const storageRef = ref(storage, `media/${id}`);
    
    let downloadUrl: string;

    if (typeof data === 'string') {
      // Handle base64 / Data URL from Identity Captures
      await uploadString(storageRef, data, 'data_url');
    } else {
      // Handle Blob / File from Feed/Admin dispatches
      await uploadBytes(storageRef, data, {
        contentType: data.type || 'application/octet-stream'
      });
    }
    
    downloadUrl = await getDownloadURL(storageRef);

    // 1. REGISTER IN INTERNAL RESOLUTION REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: downloadUrl,
      createdAt: serverTimestamp(),
      provider: "FIREBASE_NATIVE"
    }, { merge: true });

    // 2. MASTER FILES LOG (Audited Transparency)
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: downloadUrl,
      createdAt: Date.now(),
      type: typeof data === 'string' ? 'BASE64' : data.type
    });

    RESOLUTION_CACHE.set(id, downloadUrl);
    return downloadUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Transmission interrupted:", e);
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

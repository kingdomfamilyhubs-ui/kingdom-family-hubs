'use client';

/**
 * @fileOverview Institutional Firebase Storage Vault
 * Re-established as the primary repository for GIFGC binary assets.
 * Double-registers coordinates in 'media_signals' and 'files' master registry.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, uploadString, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Dispatches a binary payload directly to Firebase Storage.
 * Double-registers coordinates in 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating Firebase Storage dispatch for signal: ${id}`);
  
  try {
    const { firestore, storage } = initializeFirebase();
    const storageRef = ref(storage, `media/${id}`);
    
    let downloadUrl: string;

    if (typeof data === 'string') {
      // Handle base64 / Data URL
      await uploadString(storageRef, data, 'data_url');
    } else {
      // Handle Blob / File with explicit metadata for grid stability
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
      provider: "FIREBASE_STORAGE"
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
    console.error("[VAULT_CRITICAL] Firebase Storage synchronization failed:", e);
    throw e;
  }
}

/**
 * Retrieves a media asset URL directly from the cloud registry.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  if (!id) return null;
  
  // Standard web coordinates bypass the vault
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
 * Returns undefined while loading to allow UI components to show a loader/pulse.
 */
export function useResolvedMedia(src: string | undefined) {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!src) {
      setResolvedUrl(undefined);
      return;
    }

    // Immediate return for full URLs or data URIs
    if (src.startsWith('http') || src.startsWith('data:')) {
      setResolvedUrl(src);
      return;
    }

    // Cache hit
    if (RESOLUTION_CACHE.has(src)) {
      setResolvedUrl(RESOLUTION_CACHE.get(src));
      return;
    }

    let isMounted = true;
    const { firestore } = initializeFirebase();

    // Reset state to loading for the new ID
    setResolvedUrl(undefined);

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // Late Signal Detection: Listen for the cloud coordinate to be established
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

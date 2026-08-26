'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Global Firebase Storage Grid.
 * Hardened for 100% reliability across all browser terminals (AppCreator24, etc).
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol
 * Dispatches binary assets to the global Firebase grid.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating sovereign dispatch: ${id}`);
  
  try {
    const { storage, firestore } = initializeFirebase();
    
    // A. PREPARE BINARY PAYLOAD
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      // Tactical content-type inference
      contentType = data.type || 'application/octet-stream';
    } else {
      binaryData = new Blob([data], { type: 'application/octet-stream' });
    }

    // B. TRANSMISSION TO FIREBASE GRID
    const storageRef = ref(storage, `media/${id}`);
    const metadata = { contentType };
    
    console.log(`[VAULT] Transmitting binary to storage grid...`);
    const snapshot = await uploadBytes(storageRef, binaryData, metadata);
    const cloudUrl = await getDownloadURL(snapshot.ref);

    // C. REGISTER IN INTERNAL REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      createdAt: serverTimestamp(),
      provider: "FIREBASE_NATIVE"
    }, { merge: true });

    // Backwards compatibility with standard files collection
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: cloudUrl,
      createdAt: Date.now()
    });

    RESOLUTION_CACHE.set(id, cloudUrl);
    console.log(`[VAULT] Signal archived: ${cloudUrl}`);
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
  // If it's already a full coordinate, return it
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

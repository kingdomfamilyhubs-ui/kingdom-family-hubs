
'use client';

/**
 * @fileOverview Institutional Cloud-Direct Media Vault
 * Flow: Firebase App (Client) -> Server Action (Function) -> Backblaze B2
 * Every dispatch is double-registered in Firestore 'media_signals' and 'files' collection.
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
 * Dispatches a binary payload directly to the cloud grid via the Server Gateway.
 * Double-registers coordinates in 'media_signals' and 'files' master registry.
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
    
    // 1. DISPATCH TO SERVER GATEWAY (Next.js Server Action)
    const result = await uploadToB2(id, base64, contentType);
    
    if (result.success && result.url) {
      // 2. REGISTER IN INTERNAL RESOLUTION REGISTRY
      const mediaRef = doc(firestore, "media_signals", id);
      await setDoc(mediaRef, {
        id,
        url: result.url,
        type: contentType,
        createdAt: serverTimestamp(),
        provider: "BACKBLAZE_B2"
      });

      // 3. MASTER FILES LOG (Audited Transparency)
      await addDoc(collection(firestore, "files"), {
        name: originalName,
        url: result.url,
        createdAt: Date.now(),
      });

      RESOLUTION_CACHE.set(id, result.url);
      return result.url;
    } else {
      throw new Error(result.error || "Cloud gateway denied access.");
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

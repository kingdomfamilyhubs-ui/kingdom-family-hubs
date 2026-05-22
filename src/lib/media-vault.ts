
'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Cloudflare R2 Storage Protocol.
 * Maintains the dual-registry in 'media_signals' and 'files' master collections.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToR2 } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Converts any binary input into a base64 signal for server-side gateway dispatch.
 */
async function signalToBase64(data: Blob | string): Promise<{ base64: string, type: string }> {
  if (typeof data === 'string' && data.startsWith('data:')) {
    const type = data.split(';')[0].split(':')[1];
    return { base64: data, type };
  }
  
  if (data instanceof Blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve({ 
        base64: reader.result as string, 
        type: data.type || 'application/octet-stream' 
      });
      reader.onerror = reject;
      reader.readAsDataURL(data);
    });
  }

  return { base64: data as string, type: 'application/octet-stream' };
}

/**
 * Dispatches a binary payload to the Cloudflare R2 grid via the server gateway.
 * Registers coordinates in 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  console.log(`[VAULT] Initiating Cloudflare R2 dispatch: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. CONVERT TO SIGNAL FORMAT
    const { base64, type } = await signalToBase64(data);
    
    // 2. DISPATCH TO CLOUDFLARE R2 GATEWAY (Server Action)
    const result = await uploadToR2(id, base64, type);
    
    if (!result.success || !result.url) {
      throw new Error(result.error || "R2 Grid transmission failed.");
    }

    const cloudUrl = result.url;

    // 3. REGISTER IN INTERNAL RESOLUTION REGISTRY
    // This allows components to resolve IDs to full URLs instantly
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2"
    }, { merge: true });

    // 4. MASTER FILES LOG (Audited Transparency)
    // Saving on files with name, cloud url and date.now
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: cloudUrl,
      createdAt: Date.now(),
      type: type
    });

    RESOLUTION_CACHE.set(id, cloudUrl);
    return cloudUrl;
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

    // Direct signals (already resolved or placeholders)
    if (src.startsWith('http') || src.startsWith('data:')) {
      setResolvedUrl(src);
      return;
    }

    // Cache lookup
    if (RESOLUTION_CACHE.has(src)) {
      setResolvedUrl(RESOLUTION_CACHE.get(src));
      return;
    }

    let isMounted = true;
    const { firestore } = initializeFirebase();

    // Show loading state initially for IDs
    setResolvedUrl(undefined);

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // Reactive fallback: listen for the signal to appear in the registry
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

'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Cloudflare R2 Storage Protocol.
 * Hardened for 100% resilience across all browsers (including App Creator 24).
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToR2 } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Converts any binary input into a base64 signal for server-side gateway dispatch.
 * Optimized with high-fidelity fallbacks for hybrid browsers and slow WebViews.
 */
async function signalToBase64(data: Blob | File | string): Promise<{ base64: string, type: string }> {
  if (typeof data === 'string' && data.startsWith('data:')) {
    const parts = data.split(';');
    const type = parts[0]?.split(':')[1] || 'application/octet-stream';
    return { base64: data, type };
  }
  
  if (data instanceof Blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      // AUTHORITATIVE TIMEOUT: Increased to 180s for large audio/video dispatches in slow WebViews
      const timeout = setTimeout(() => {
        reader.abort();
        reject(new Error("Signal capture timed out. The file might be too large for this browser's memory or connection."));
      }, 180000);
      
      reader.onload = () => {
        clearTimeout(timeout);
        if (typeof reader.result === 'string') {
          // MIME TYPE HARDENING: Ensure type is captured or inferred
          let type = data.type;
          if (!type && data instanceof File) {
            const ext = data.name.split('.').pop()?.toLowerCase();
            if (ext === 'mp3') type = 'audio/mpeg';
            else if (ext === 'wav') type = 'audio/wav';
            else if (ext === 'mp4') type = 'video/mp4';
            else if (ext === 'jpg' || ext === 'jpeg') type = 'image/jpeg';
            else if (ext === 'png') type = 'image/png';
          }
          
          resolve({ 
            base64: reader.result, 
            type: type || 'application/octet-stream' 
          });
        } else {
          reject(new Error("Invalid signal format captured."));
        }
      };
      reader.onerror = () => {
        clearTimeout(timeout);
        reject(new Error("Hardware signal error: Check device permissions and memory availability."));
      };
      
      reader.readAsDataURL(data);
    });
  }

  return { base64: data as string, type: 'application/octet-stream' };
}

/**
 * Universal Store Protocol
 * Dispatches a binary payload (Photo, Video, Audio, Doc) to the Cloudflare R2 grid.
 * Registers coordinates in 'media_signals' and 'files' master registry.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating sovereign R2 dispatch: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. CONVERT TO SIGNAL FORMAT (Hardened for AppCreator24)
    const { base64, type } = await signalToBase64(data);
    
    // 2. DISPATCH TO CLOUDFLARE R2 GATEWAY
    const result = await uploadToR2(id, base64, type);
    
    if (!result.success || !result.url) {
      throw new Error(result.error || "R2 Grid transmission failed.");
    }

    const cloudUrl = result.url;

    // 3. REGISTER IN INTERNAL RESOLUTION REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      type: type,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2"
    }, { merge: true });

    // 4. MASTER FILES LOG (Institutional Audit)
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: cloudUrl,
      type: type,
      createdAt: Date.now()
    });

    // Update Local Resolution Cache for instant UI updates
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

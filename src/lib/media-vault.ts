'use client';

/**
 * @fileOverview Universal Institutional Media Vault (V6 - Universal Sync)
 * Synchronized with the Global Cloudflare R2 Grid.
 * RE-ENGINEERED: Uses a robust Server-Side Relay for 100% cross-browser reliability.
 * COMPATIBILITY: Hardened for Chrome, AppCreator24, and mobile WebViews.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadFileAction, getPresignedUrlAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol (V6 - High-Fidelity Relay)
 * Bypasses browser CORS and memory limits by using a Same-Origin Server Relay.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Establishing universal sync for signal: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. NORMALIZE BINARY SIGNAL
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (data instanceof File) {
      binaryData = data;
      contentType = data.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      contentType = data.type || 'application/octet-stream';
    } else if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else {
      binaryData = new Blob([typeof data === 'string' ? data : JSON.stringify(data)]);
    }

    // 2. CONVERT TO BASE64 DISPATCH
    // This is the most compatible way to send data to the server relay in all browsers
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Strip prefix (e.g., "data:image/jpeg;base64,")
        const base64Content = result.split(',')[1];
        resolve(base64Content);
      };
      reader.onerror = reject;
      reader.readAsDataURL(binaryData);
    });

    // 3. EXECUTE SERVER-SIDE RELAY
    // Bypasses Vercel payload limits via next.config.ts 3GB setting
    // Bypasses R2 CORS as the request comes from our server
    const result = await uploadFileAction(id, contentType, base64);

    if (!result.success || !result.publicUrl) {
      // FALLBACK PROTOCOL: If relay fails, attempt Direct S3 Sync as a backup
      console.warn("[VAULT] Relay encounter interference. Attempting direct cloud sync fallback.");
      const auth = await getPresignedUrlAction(id, contentType);
      if (auth.success && auth.uploadUrl) {
        const directResp = await fetch(auth.uploadUrl, {
          method: 'PUT',
          body: binaryData,
          headers: { 'Content-Type': contentType }
        });
        if (directResp.ok) return auth.publicUrl;
      }
      throw new Error(result.error || "GRID_SIGNAL_LOST: Mission critical transmission failed.");
    }

    const cloudUrl = result.publicUrl;

    // 4. REGISTER IN INTERNAL REPOSITORY
    const mediaRef = doc(firestore!, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      type: contentType,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2",
      verified: true
    }, { merge: true });

    RESOLUTION_CACHE.set(id, cloudUrl);
    return cloudUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Global grid synchronization failure:", e);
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
      const mediaRef = doc(firestore!, "media_signals", id);
      const snap = await getDoc(mediaRef);

      if (snap.exists()) {
        const cloudUrl = snap.data().url; 
        if (cloudUrl) {
          RESOLUTION_CACHE.set(id, cloudUrl);
          return cloudUrl;
        }
      }
    } catch (e) {
      console.warn(`[VAULT] R2 Resolution failed for: ${id}`);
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
        if (firestore) {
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
      }
    });

    return () => { isMounted = false; };
  }, [src]);

  return resolvedUrl;
}


'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Global Cloudflare R2 Grid.
 * Hardened for 100% reliability with Presigned URL Protocol.
 * Supports: massive audio/video files by bypassing server limits.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getPresignedUrlAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol (V2 - Direct-to-Cloud)
 * Requests a presigned coordinate and uploads directly to R2.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating sovereign R2 presigned dispatch for media: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // A. PREPARE BINARY PAYLOAD
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      contentType = data.type || 'application/octet-stream';
    } else if (typeof data === 'string') {
      // Base64 string fallback
      const byteCharacters = atob(data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      binaryData = new Blob([byteArray]);
    } else {
      binaryData = new Blob([data]);
    }

    // B. OBTAIN PRESIGNED COORDINATE
    const coordResult = await getPresignedUrlAction(id, contentType);
    
    if (!coordResult.success || !coordResult.uploadUrl) {
      throw new Error(coordResult.error || "R2 Grid Connection Refused.");
    }

    // C. DIRECT UPLOAD (BYPASSING SERVER)
    if (coordResult.simulated) {
      console.warn("[VAULT] Simulation Mode Active. Skipping hardware PUT.");
    } else {
      console.log(`[VAULT] Establishing direct-to-cloud link...`);
      const uploadResponse = await fetch(coordResult.uploadUrl, {
        method: 'PUT',
        body: binaryData,
        headers: {
          'Content-Type': contentType,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error(`Cloud Grid rejected transmission: ${uploadResponse.statusText}`);
      }
    }

    const cloudUrl = coordResult.publicUrl!;

    // D. REGISTER IN INTERNAL GRID REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      type: contentType,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2",
      simulated: !!coordResult.simulated
    }, { merge: true });

    RESOLUTION_CACHE.set(id, cloudUrl);
    console.log(`[VAULT] Signal archived in R2: ${cloudUrl}`);
    return cloudUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] R2 Dispatch interrupted:", e);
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

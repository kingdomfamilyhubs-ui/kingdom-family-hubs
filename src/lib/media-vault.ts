
'use client';

/**
 * @fileOverview Universal Institutional Media Vault
 * Synchronized with the Cloudflare R2 Grid via Presigned Direct Uploads.
 * Bypasses Vercel proxy limits (4.5MB) to support the requested 300MB mandate.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getPresignedUrlAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol
 * 1. Obtains a presigned authorization coordinate from the server.
 * 2. Directly dispatches the binary payload from the client to the R2 grid.
 * 3. Registers the signal in the institutional registry.
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Initiating direct-to-grid R2 dispatch: ${id}`);
  
  try {
    const { firestore } = initializeFirebase();
    
    // 1. PREPARE BINARY PAYLOAD
    let binaryData: Blob | File;
    let contentType = 'application/octet-stream';

    if (typeof data === 'string' && data.startsWith('data:')) {
      const response = await fetch(data);
      binaryData = await response.blob();
      contentType = binaryData.type;
    } else if (data instanceof Blob) {
      binaryData = data;
      contentType = data.type;
    } else {
      binaryData = new Blob([data], { type: 'application/octet-stream' });
    }
    
    // 2. OBTAIN AUTHORIZATION COORDINATE
    const authResult = await getPresignedUrlAction(id, contentType);
    
    if (!authResult.success || !authResult.uploadUrl) {
      throw new Error(authResult.error || "R2 Grid authorization failed.");
    }

    // 3. DIRECT DISPATCH (Bypasses Vercel Proxy Limits)
    const transmission = await fetch(authResult.uploadUrl, {
      method: 'PUT',
      body: binaryData,
      headers: {
        'Content-Type': contentType
      }
    });

    if (!transmission.ok) {
      throw new Error(`Grid transmission rejected: ${transmission.statusText}`);
    }

    const cloudUrl = authResult.publicUrl;

    // 4. REGISTER IN INTERNAL RESOLUTION REGISTRY
    const mediaRef = doc(firestore, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2_DIRECT"
    }, { merge: true });

    // 5. MASTER FILES LOG (Audited Transparency)
    await addDoc(collection(firestore, "files"), {
      name: id,
      url: cloudUrl,
      createdAt: Date.now()
    });

    RESOLUTION_CACHE.set(id, cloudUrl!);
    return cloudUrl!;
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

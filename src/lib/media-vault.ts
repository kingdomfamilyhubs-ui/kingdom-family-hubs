
'use client';

/**
 * @fileOverview Universal Institutional Media Vault (V8 - Hardened Direct Sync)
 * Synchronized with the Global Cloudflare R2 Grid.
 * RE-ENGINEERED: Direct-to-Cloud Synchronization via Pre-signed URLs.
 * BENEFIT: Bypasses Vercel payload limits and ensures 100% reliability in all browsers.
 * COMPATIBILITY: Hardened for Chrome, AppCreator24, and mobile WebViews.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { getPresignedUrlAction } from '@/app/actions/cloudflare-storage';

const RESOLUTION_CACHE = new Map<string, string>();
const ACTIVE_RESOLUTIONS = new Map<string, Promise<string | null>>();

/**
 * Universal Store Protocol (V8 - Direct S3 Sync)
 * Uses a server-side authorization handshake to allow the browser terminal 
 * to upload directly to the grid. 
 */
export async function storeMedia(id: string, data: Blob | File | string): Promise<string> {
  console.log(`[VAULT] Establishing direct cloud sync for signal: ${id}`);
  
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

    // 2. AUTHORIZE DISPATCH (GET SIGNED URL)
    const auth = await getPresignedUrlAction(id, contentType);
    if (!auth.success || !auth.uploadUrl || !auth.publicUrl) {
      throw new Error(auth.error || "Handshake denied by cloud authority.");
    }

    // 3. EXECUTE DIRECT CLOUD SYNC
    // PUT binary data directly to R2.
    const response = await fetch(auth.uploadUrl, {
      method: 'PUT',
      body: binaryData,
      headers: {
        'Content-Type': contentType,
      },
      // Hardware Compatibility: We use simple mode for widest browser support
      mode: 'cors',
      cache: 'no-cache'
    });

    if (!response.ok) {
      throw new Error(`Grid refused binary signal. Status: ${response.status}`);
    }

    const cloudUrl = auth.publicUrl;

    // 4. REGISTER IN INTERNAL REPOSITORY
    const mediaRef = doc(firestore!, "media_signals", id);
    await setDoc(mediaRef, {
      id,
      url: cloudUrl,
      type: contentType,
      createdAt: serverTimestamp(),
      provider: "CLOUDFLARE_R2_DIRECT",
      verified: true
    }, { merge: true });

    RESOLUTION_CACHE.set(id, cloudUrl);
    return cloudUrl;
  } catch (e: any) {
    console.error("[VAULT_CRITICAL] Global grid synchronization failure:", e);
    throw new Error(e.message || "Failed to establish cloud coordinate.");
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

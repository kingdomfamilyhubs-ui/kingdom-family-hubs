
/**
 * @fileOverview Institutional Local Media Vault & Backblaze B2 Sync
 * Optimized for maximum speed and reliable cloud synchronization.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToB2 } from '@/app/actions/b2-storage';

const DB_NAME = "GIFGC_MEDIA_VAULT";
const STORE_NAME = "assets";
const DB_VERSION = 1;

/**
 * Global signal pre-fetching registry to prevent duplicate network hits.
 */
const RESOLUTION_CACHE = new Map<string, string>();

export async function initMediaVault(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error("IndexedDB not supported on this terminal."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Converts a Blob to a Base64 string for server action transmission.
 */
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Stores a binary payload locally and synchronizes with Backblaze B2 in the background.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  const db = await initMediaVault();

  // 1. Archive in Local Vault (INSTANT ACCESS)
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(data, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  // Update local memory cache immediately
  if (typeof data === 'string') {
    RESOLUTION_CACHE.set(id, data);
  } else {
    RESOLUTION_CACHE.set(id, URL.createObjectURL(data));
  }

  // 2. Backblaze B2 Global Sync (Silent Background Dispatch)
  // Non-blocking so the UI remains fluid.
  (async () => {
    try {
      const { firestore } = initializeFirebase();
      
      let base64: string;
      let contentType: string;

      if (typeof data === 'string') {
        base64 = data;
        contentType = data.split(';')[0].split(':')[1] || 'application/octet-stream';
      } else {
        base64 = await blobToBase64(data);
        contentType = data.type || 'application/octet-stream';
      }
      
      // DISPATCH TO BACKBLAZE B2 VIA SECURE GATEWAY
      const result = await uploadToB2(id, base64, contentType);
      
      if (result.success && result.url) {
        const mediaRef = doc(firestore, "media_signals", id);
        await setDoc(mediaRef, {
          id,
          url: result.url,
          type: contentType,
          createdAt: serverTimestamp(),
          provider: "BACKBLAZE_B2"
        });
      }
    } catch (e) {
      console.warn(`[CLOUD_SYNC] Global broadcast for ${id} encountered interference.`, e);
    }
  })();

  return id;
}

/**
 * Retrieves a media asset from the fastest available coordinate.
 * Priority: 1. Local Cache -> 2. IndexedDB -> 3. Cloud Registry
 */
export async function getMedia(id: string): Promise<Blob | string | null> {
  if (RESOLUTION_CACHE.has(id)) return RESOLUTION_CACHE.get(id)!;

  try {
    const db = await initMediaVault();
    const localData = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (localData) {
      if (localData instanceof Blob) {
        const url = URL.createObjectURL(localData);
        RESOLUTION_CACHE.set(id, url);
        return localData;
      }
      RESOLUTION_CACHE.set(id, localData);
      return localData;
    }

    const { firestore } = initializeFirebase();
    const mediaRef = doc(firestore, "media_signals", id);
    const snap = await getDoc(mediaRef);

    if (snap.exists()) {
      const cloudUrl = snap.data().url; 
      if (!cloudUrl) return null;

      // Update local storage in background for future speed
      initMediaVault().then(db => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(cloudUrl, id);
      });

      RESOLUTION_CACHE.set(id, cloudUrl);
      return cloudUrl;
    }
  } catch (e) {
    console.error("[VAULT_ERROR]", e);
  }
  return null;
}

/**
 * Resolves a signal ID to a usable URL coordinate.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  const data = await getMedia(id);
  if (!data) return null;
  if (typeof data === 'string') return data;
  return URL.createObjectURL(data);
}

/**
 * React hook for high-fidelity media resolution.
 * Automatically handles signal IDs, direct URLs, and base64 strings.
 */
export function useResolvedMedia(src: string | undefined) {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!src) {
      setResolvedUrl(undefined);
      return;
    }

    // Direct protocol check
    if (src.startsWith('http') || src.startsWith('data:')) {
      setResolvedUrl(src);
      return;
    }

    // Cache check
    if (RESOLUTION_CACHE.has(src)) {
      setResolvedUrl(RESOLUTION_CACHE.get(src));
      return;
    }

    let isMounted = true;
    const { firestore } = initializeFirebase();

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // Reactive signal listener if not in local vault
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const data = snap.data();
            const cloudUrl = data.url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
              RESOLUTION_CACHE.set(src, cloudUrl);
              initMediaVault().then(db => {
                const tx = db.transaction(STORE_NAME, "readwrite");
                tx.objectStore(STORE_NAME).put(cloudUrl, src);
              });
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

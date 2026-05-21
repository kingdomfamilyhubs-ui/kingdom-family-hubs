
/**
 * @fileOverview Institutional Local Media Vault & Backblaze B2 Sync
 * Manages the persistent storage of binary assets on the citizen's device 
 * while synchronizing with the Global Backblaze B2 Grid.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToB2 } from '@/app/actions/b2-storage';

const DB_NAME = "GIFGC_MEDIA_VAULT";
const STORE_NAME = "assets";
const DB_VERSION = 1;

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

  // 1. Archive in Local Vault (FAST)
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(data, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  // 2. Backblaze B2 Global Sync (Background Dispatch)
  setTimeout(async () => {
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
        console.log(`[B2_SYNC] Signal ${id} active on Backblaze Grid: ${result.url}`);
      }
    } catch (e) {
      console.warn(`[B2_SYNC] Global broadcast for ${id} encountered interference.`, e);
    }
  }, 0);

  return id;
}

export async function getMedia(id: string): Promise<Blob | string | null> {
  try {
    const db = await initMediaVault();
    const localData = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (localData) return localData;

    const { firestore } = initializeFirebase();
    const mediaRef = doc(firestore, "media_signals", id);
    const snap = await getDoc(mediaRef);

    if (snap.exists()) {
      const cloudData = snap.data().url; 
      if (!cloudData) return null;

      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(cloudData, id);
      return cloudData;
    }
  } catch (e) {
    console.error("[MEDIA_RETRIEVAL_ERROR]", e);
  }
  return null;
}

export async function getMediaUrl(id: string): Promise<string | null> {
  const data = await getMedia(id);
  if (!data) return null;
  if (typeof data === 'string' && (data.startsWith('http') || data.startsWith('data:'))) return data;
  if (data instanceof Blob) return URL.createObjectURL(data);
  return data as string;
}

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

    let isMounted = true;
    const { firestore } = initializeFirebase();

    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const data = snap.data();
            const cloudUrl = data.url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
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

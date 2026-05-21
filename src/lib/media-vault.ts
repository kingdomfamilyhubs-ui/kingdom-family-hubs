/**
 * @fileOverview Institutional Local Media Vault & Cloud Sync
 * Manages the persistent storage of binary assets on the citizen's device 
 * while synchronizing with the Global Cloud Grid (Firebase Storage).
 * 
 * OPTIMIZED: Moves heavy base64 and upload tasks to background processing
 * to maintain professional interface fluidity.
 * REACTIVE: useResolvedMedia now listens to the global grid for instant updates.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeFirebase } from '@/firebase';

const DB_NAME = "GIFGC_MEDIA_VAULT";
const STORE_NAME = "assets";
const DB_VERSION = 1;

/**
 * Initializes the connection to the local media grid.
 */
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
 * Converts a data URI to a Blob for global synchronization.
 */
function dataUriToBlob(dataUri: string): Blob {
  const split = dataUri.split(',');
  const byteString = atob(split[1]);
  const mimeString = split[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

/**
 * Stores a binary payload locally and synchronizes with the Global Grid in the background.
 * @param id The unique signal coordinate for the asset.
 * @param data The binary data (Blob or Base64 string).
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  const db = await initMediaVault();

  // 1. Archive in Local Vault (FAST - Primary objective for user responsiveness)
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(data, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  // 2. Global Cloud Sync (Background Dispatch to Firebase Storage)
  setTimeout(async () => {
    try {
      const { firestore, storage } = initializeFirebase();
      const storageRef = ref(storage, `kingdom_hub_assets/${id}`);
      
      let blob: Blob;
      if (typeof data === 'string') {
        if (data.startsWith('data:')) {
          blob = dataUriToBlob(data);
        } else {
          console.warn(`[MEDIA_SYNC] Signal ${id} has invalid string format. Skipping sync.`);
          return;
        }
      } else {
        blob = data;
      }
      
      // DISPATCH TO FIREBASE STORAGE
      await uploadBytes(storageRef, blob);
      const downloadUrl = await getDownloadURL(storageRef);
      
      const mediaRef = doc(firestore, "media_signals", id);
      await setDoc(mediaRef, {
        id,
        url: downloadUrl,
        type: blob.type || 'application/octet-stream',
        createdAt: serverTimestamp()
      });
      console.log(`[MEDIA_SYNC] Signal ${id} active on Firebase Storage: ${downloadUrl}`);
    } catch (e) {
      console.warn(`[MEDIA_SYNC] Global broadcast for ${id} encountered interference.`, e);
    }
  }, 0);

  return id;
}

/**
 * Retrieves a binary payload or CDN URL, pulling from the cloud if missing locally.
 * @param id The signal coordinate to scan.
 */
export async function getMedia(id: string): Promise<Blob | string | null> {
  try {
    // 1. Scan Local Vault
    const db = await initMediaVault();
    const localData = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (localData) return localData;

    // 2. Pull from Global Cloud Grid if not found locally
    const { firestore } = initializeFirebase();
    const mediaRef = doc(firestore, "media_signals", id);
    const snap = await getDoc(mediaRef);

    if (snap.exists()) {
      const snapData = snap.data();
      const cloudData = snapData.url; 
      
      if (!cloudData) return null;

      // Cache locally for future mission cycles
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(cloudData, id);
      return cloudData;
    }
  } catch (e) {
    console.error("[MEDIA_RETRIEVAL_ERROR]", e);
  }
  return null;
}

/**
 * Generates a local URL or returns the CDN URL for a stored asset.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  const data = await getMedia(id);
  if (!data) return null;
  
  if (typeof data === 'string' && (data.startsWith('http') || data.startsWith('data:'))) {
    return data;
  }
  
  if (data instanceof Blob) {
    return URL.createObjectURL(data);
  }
  
  return data as string;
}

/**
 * React hook to resolve a media source (Signal ID or Direct URL).
 * Upgraded with onSnapshot to listen for background Firebase sync completion.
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

    let isMounted = true;
    const { firestore } = initializeFirebase();

    // 1. Check local vault first
    getMediaUrl(src).then(url => {
      if (url && isMounted) {
        setResolvedUrl(url);
      } else if (isMounted) {
        // 2. Listen to global grid for signal activation (reactive sync)
        const mediaRef = doc(firestore, "media_signals", src);
        const unsubscribe = onSnapshot(mediaRef, (snap) => {
          if (snap.exists() && isMounted) {
            const data = snap.data();
            const cloudUrl = data.url;
            if (cloudUrl) {
              setResolvedUrl(cloudUrl);
              // Archive locally for future cycles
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

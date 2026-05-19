
/**
 * @fileOverview Institutional Local Media Vault & Cloud Sync
 * Manages the persistent storage of binary assets on the citizen's device 
 * while synchronizing with the Global Cloud Grid (Cloudinary).
 * 
 * OPTIMIZED: Moves heavy base64 and upload tasks to background processing
 * to maintain professional interface fluidity.
 * REACTIVE: useResolvedMedia now listens to the global grid for instant updates.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { uploadToCloudinary } from '@/app/actions/cloudinary';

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
 * Converts a Blob to a Base64 string for global synchronization.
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

  // 2. Global Cloud Sync (Background Dispatch)
  // We do NOT await this to prevent UI freezing during large file uploads.
  setTimeout(async () => {
    try {
      const { firestore } = initializeFirebase();
      let base64Data = typeof data === 'string' ? data : await blobToBase64(data);
      
      // DISPATCH TO CLOUDINARY
      const uploadResult = await uploadToCloudinary(base64Data, id);
      
      if (uploadResult.success && uploadResult.url) {
        const mediaRef = doc(firestore, "media_signals", id);
        await setDoc(mediaRef, {
          id,
          url: uploadResult.url, // Store the high-fidelity URL
          type: uploadResult.type,
          createdAt: serverTimestamp()
        });
        console.log(`[MEDIA_SYNC] Signal ${id} active on Global CDN: ${uploadResult.url}`);
      }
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
      const cloudData = snapData.url || snapData.data; // Prioritize high-fidelity Cloudinary URL
      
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
 * Upgraded with onSnapshot to listen for background Cloudinary sync completion.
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
            const cloudUrl = data.url || data.data;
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


/**
 * @fileOverview Institutional Local Media Vault & Cloud Sync
 * Manages the persistent storage of binary assets (photos, videos, voice notes)
 * on the citizen's device while synchronizing with the global cloud grid.
 * 
 * OPTIMIZED: Uses background processing for heavy Base64 and Firestore tasks
 * to prevent UI freezing.
 */

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp, getFirestore } from 'firebase/firestore';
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
 * Converts a Blob to a Base64 string for cloud synchronization.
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
 * Stores a binary payload locally and synchronizes with the cloud grid in the background.
 * @param id The unique signal coordinate for the asset.
 * @param data The binary data (Blob or Base64 string).
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  const db = await initMediaVault();

  // 1. Archive in Local Vault (FAST - Primary objective)
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(data, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  // 2. Background Cloud Sync (SLOW - Dispatched to background thread)
  // We do NOT await this to prevent UI freezing.
  setTimeout(async () => {
    try {
      const { firestore } = initializeFirebase();
      let base64Data = typeof data === 'string' ? data : await blobToBase64(data);
      
      const mediaRef = doc(firestore, "media_signals", id);
      await setDoc(mediaRef, {
        id,
        data: base64Data,
        createdAt: serverTimestamp()
      });
      console.log(`[MEDIA_SYNC] Signal ${id} broadcasted to cloud grid.`);
    } catch (e) {
      console.warn(`[MEDIA_SYNC] Background broadcast for ${id} failed.`, e);
    }
  }, 0);

  return id;
}

/**
 * Retrieves a binary payload, pulling from the cloud if missing locally.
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

    // 2. Pull from Cloud Grid if not found locally
    const { firestore } = initializeFirebase();
    const mediaRef = doc(firestore, "media_signals", id);
    const snap = await getDoc(mediaRef);

    if (snap.exists()) {
      const cloudData = snap.data().data;
      // Cache locally for future use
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
 * Generates a local URL for a stored asset.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  const data = await getMedia(id);
  if (!data) return null;
  if (data instanceof Blob) {
    return URL.createObjectURL(data);
  }
  return data as string; // Likely a base64 string
}

/**
 * React hook to resolve a media source (Signal ID or URL).
 */
export function useResolvedMedia(src: string | undefined) {
  const [resolvedUrl, setResolvedUrl] = useState<string | undefined>(src);

  useEffect(() => {
    if (!src) {
      setResolvedUrl(undefined);
      return;
    }

    if (src.startsWith('http') || src.startsWith('data:')) {
      setResolvedUrl(src);
    } else {
      getMediaUrl(src).then(url => {
        if (url) setResolvedUrl(url);
      });
    }
  }, [src]);

  return resolvedUrl;
}

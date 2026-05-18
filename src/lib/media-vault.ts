/**
 * @fileOverview Institutional Local Media Vault
 * Manages the persistent storage of binary assets (photos, videos, voice notes)
 * on the citizen's device using the browser's IndexedDB grid.
 */

import { useState, useEffect } from 'react';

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
 * Stores a binary payload (Blob or Base64) in the local vault.
 * @param id The unique signal coordinate for the asset.
 * @param data The binary data to archive.
 */
export async function storeMedia(id: string, data: Blob | string): Promise<string> {
  const db = await initMediaVault();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put(data, id);
    
    tx.oncomplete = () => resolve(id);
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Retrieves a binary payload from the local vault.
 * @param id The signal coordinate to scan.
 */
export async function getMedia(id: string): Promise<Blob | string | null> {
  try {
    const db = await initMediaVault();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);
      
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    return null;
  }
}

/**
 * Generates a local URL for a stored Blob.
 */
export async function getMediaUrl(id: string): Promise<string | null> {
  const data = await getMedia(id);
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

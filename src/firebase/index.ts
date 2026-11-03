'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

/**
 * SOVEREIGN SINGLETON GRID
 * Hardened instance management to prevent redundant initialization and internal state conflicts.
 * Ensures only one authoritative signal exists per browser terminal.
 */
let firebaseAppInstance: FirebaseApp | undefined;
let authInstance: Auth | undefined;
let firestoreInstance: Firestore | undefined;
let storageInstance: FirebaseStorage | undefined;

export function initializeFirebase() {
  if (typeof window !== 'undefined') {
    // 1. APP AUTHENTICATION
    if (!firebaseAppInstance) {
      if (!getApps().length) {
        try {
          firebaseAppInstance = initializeApp(firebaseConfig);
        } catch (e) {
          firebaseAppInstance = getApp();
        }
      } else {
        firebaseAppInstance = getApp();
      }
    }

    // 2. SERVICE SYNCHRONIZATION
    if (!authInstance) {
      authInstance = getAuth(firebaseAppInstance);
    }
    
    if (!firestoreInstance) {
      firestoreInstance = getFirestore(firebaseAppInstance);
    }
    
    if (!storageInstance) {
      storageInstance = getStorage(firebaseAppInstance);
    }

    return { 
      firebaseApp: firebaseAppInstance, 
      auth: authInstance, 
      firestore: firestoreInstance, 
      storage: storageInstance 
    };
  }

  // SSR FALLBACK
  return {
    firebaseApp: null,
    auth: null,
    firestore: null,
    storage: null
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';

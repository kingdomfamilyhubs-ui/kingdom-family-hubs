'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// PERSISTENT SINGLETON GRID
// Caching instances locally to prevent redundant initialization during HMR
let firebaseAppInstance: FirebaseApp | undefined;
let authInstance: Auth | undefined;
let firestoreInstance: Firestore | undefined;
let storageInstance: FirebaseStorage | undefined;

export function initializeFirebase() {
  if (typeof window !== 'undefined') {
    if (!getApps().length) {
      try {
        firebaseAppInstance = initializeApp(firebaseConfig);
      } catch (e) {
        firebaseAppInstance = getApp();
      }
    } else {
      firebaseAppInstance = getApp();
    }

    if (!authInstance) authInstance = getAuth(firebaseAppInstance);
    if (!firestoreInstance) firestoreInstance = getFirestore(firebaseAppInstance);
    if (!storageInstance) storageInstance = getStorage(firebaseAppInstance);

    return { 
      firebaseApp: firebaseAppInstance, 
      auth: authInstance, 
      firestore: firestoreInstance, 
      storage: storageInstance 
    };
  }

  // Server-side fallback: Return nulls to allow components to handle SSR gracefully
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


'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

export function initializeFirebase() {
  const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);

  return { firebaseApp, firestore, auth };
}

export * from './provider';
export * from './client-provider';
export * from './auth/use-user';

// Placeholder hooks for firestore usage
export function useCollection(query: any) {
  // Real implementation would use onSnapshot
  return { data: [], loading: false, error: null };
}

export function useDoc(ref: any) {
  // Real implementation would use onSnapshot
  return { data: null, loading: false, error: null };
}

'use client';

import {
  getMessaging,
  getToken,
  onMessage
} from "firebase/messaging";

import {
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import { initializeFirebase } from "@/firebase";

/**
 * Institutional Messaging Dispatcher
 * Synchronizes browser terminals with the global notification grid.
 */
export async function registerDevice(VAPID_KEY: string) {
  const { auth, firestore, firebaseApp } = initializeFirebase();
  const user = auth?.currentUser;

  if (!user) throw new Error("Authentication required for device synchronization.");

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Grid permission for notifications not granted.");
  }

  const messaging = getMessaging(firebaseApp!);
  const token = await getToken(messaging, {
    vapidKey: VAPID_KEY
  });

  if (firestore) {
    await setDoc(
      doc(firestore, "users", user.uid, "devices", token),
      {
        token,
        platform: "web",
        updatedAt: serverTimestamp()
      }
    );
  }

  return token;
}

export function listenForNotifications(callback: (payload: any) => void) {
  const { firebaseApp } = initializeFirebase();
  const messaging = getMessaging(firebaseApp!);
  return onMessage(messaging, (payload) => {
    callback(payload);
  });
}

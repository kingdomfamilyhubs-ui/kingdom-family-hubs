'use client';
import { collection, addDoc, serverTimestamp, type Firestore } from "firebase/firestore";

/**
 * @fileOverview Institutional Notification Engine
 * Handles the dispatch of strategic intelligence signals to member terminals.
 */

export type NotificationType = "ANNOUNCEMENT" | "MESSAGE" | "MENTION" | "ALERT" | "SUCCESS";

export interface NotificationData {
  title: string;
  message: string;
  type: NotificationType;
}

/**
 * Dispatches a notification to a specific citizen.
 */
export const sendNotification = async (
  firestore: Firestore,
  userId: string,
  data: NotificationData
) => {
  if (!userId || !firestore) return;
  try {
    await addDoc(collection(firestore, "users", userId, "notifications"), {
      ...data,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (e) {
    console.error("[NOTIFY_ERROR] Signal failed to dispatch:", e);
  }
};

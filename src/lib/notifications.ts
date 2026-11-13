import { collection, addDoc, serverTimestamp } from "firebase/firestore";

/**
 * @fileOverview Institutional Notification Engine
 * Synchronized with the backend Cloud Function schema.
 * Handles the dispatch of strategic intelligence signals to member terminals.
 */

export type NotificationType = 
  | "message"
  | "post_like"
  | "post_comment"
  | "mention"
  | "follow"
  | "course"
  | "lesson"
  | "prayer"
  | "livestream"
  | "event"
  | "church_announcement";

export interface NotificationData {
  title: string;
  body: string;
  type: NotificationType;
  destination: string;
  destinationId: string;
  extraData?: Record<string, any>;
}

/**
 * Dispatches a notification signal to a specific citizen's terminal.
 * Follows the institutional schema: isRead, body, destination, destinationId.
 */
export const sendNotification = async (
  firestore: any,
  recipientUid: string,
  data: NotificationData
) => {
  if (!recipientUid || !firestore) return;
  try {
    const notificationRef = collection(firestore, "users", recipientUid, "notifications");
    await addDoc(notificationRef, {
      ...data,
      recipientUid,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (e) {
    console.error("[NOTIFY_ERROR] Signal failed to dispatch:", e);
  }
};

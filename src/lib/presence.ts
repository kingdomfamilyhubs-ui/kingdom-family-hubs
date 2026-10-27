import { doc, onSnapshot, collection, query, where, type Firestore } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";

/**
 * @fileOverview Institutional Presence Synchronization
 * Logic for maintaining citizen online signals and typing indicators.
 * Re-engineered for non-blocking execution to prevent grid-lock.
 */

/**
 * Synchronizes citizen online status with the grid.
 * Optimized with the non-blocking pattern to prevent internal assertion failures.
 */
export const setUserOnline = (firestore: Firestore, userId: string) => {
  if (!firestore || !userId) return;
  const presenceRef = doc(firestore, "presence", userId);
  
  setDocumentNonBlocking(presenceRef, {
    status: "online",
    lastSeen: new Date().toISOString()
  }, { merge: true });
};

/**
 * Sets the typing signal for a specific coordinate.
 */
export const setTyping = (firestore: Firestore, chatId: string, userId: string, isTyping: boolean, userName: string = "Citizen") => {
  if (!firestore || !chatId || !userId) return;
  const typingRef = doc(firestore, "typing", `${chatId}_${userId}`);
  
  setDocumentNonBlocking(typingRef, {
    chatId,
    userId,
    userName,
    isTyping,
    updatedAt: new Date().toISOString()
  }, { merge: true });
};

/**
 * Listens for typing interference in a sector.
 */
export const listenTyping = (firestore: Firestore, chatId: string, callback: (data: any) => void) => {
  if (!firestore || !chatId) return () => {};
  const q = query(collection(firestore, "typing"), where("chatId", "==", chatId));
  return onSnapshot(q, (snapshot) => {
    const typingDoc = snapshot.docs.find(d => d.data().isTyping);
    callback(typingDoc?.data());
  });
};

/**
 * Monitors active citizen signals in the grid.
 */
export const listenOnlineUsers = (firestore: Firestore, callback: (users: any[]) => void) => {
  if (!firestore) return () => {};
  const q = query(collection(firestore, "presence"), where("status", "==", "online"));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(users);
  });
};

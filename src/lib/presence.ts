import { doc, setDoc, onSnapshot, collection, query, where, type Firestore } from "firebase/firestore";

/**
 * Synchronizes citizen online status with the grid.
 */
export const setUserOnline = async (firestore: Firestore, userId: string) => {
  if (!firestore || !userId) return;
  await setDoc(doc(firestore, "presence", userId), {
    status: "online",
    lastSeen: new Date().toISOString()
  }, { merge: true });
};

/**
 * Sets the typing signal for a specific coordinate.
 */
export const setTyping = async (firestore: Firestore, chatId: string, userId: string, isTyping: boolean, userName: string = "Citizen") => {
  if (!firestore || !chatId || !userId) return;
  await setDoc(doc(firestore, "typing", `${chatId}_${userId}`), {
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

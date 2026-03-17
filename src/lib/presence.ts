
import { doc, setDoc, onSnapshot, collection, query, where } from "firebase/firestore";
import { firestore } from "@/firebase";

export const setUserOnline = async (userId: string) => {
  if (!userId) return;
  await setDoc(doc(firestore, "presence", userId), {
    status: "online",
    lastSeen: new Date().toISOString()
  }, { merge: true });
};

export const setTyping = async (chatId: string, userId: string, isTyping: boolean, userName: string = "Citizen") => {
  if (!chatId || !userId) return;
  await setDoc(doc(firestore, "typing", `${chatId}_${userId}`), {
    chatId,
    userId,
    userName,
    isTyping,
    updatedAt: new Date().toISOString()
  }, { merge: true });
};

export const listenTyping = (chatId: string, callback: (data: any) => void) => {
  const q = query(collection(firestore, "typing"), where("chatId", "==", chatId));
  return onSnapshot(q, (snapshot) => {
    const typingDoc = snapshot.docs.find(d => d.data().isTyping);
    callback(typingDoc?.data());
  });
};

export const listenOnlineUsers = (callback: (users: any[]) => void) => {
  const q = query(collection(firestore, "presence"), where("status", "==", "online"));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(users);
  });
};

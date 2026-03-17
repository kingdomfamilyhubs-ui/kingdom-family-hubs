
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  doc, 
  updateDoc 
} from "firebase/firestore";
import { firestore } from "@/firebase";

export const sendMessage = async (text: string, senderId: string, receiverId: string, type: "TEXT" | "VOICE" | "POLL" = "TEXT") => {
  const chatId = [senderId, receiverId].sort().join("_");
  const msgData = {
    senderId,
    text,
    type,
    createdAt: serverTimestamp()
  };
  
  await addDoc(collection(firestore, "conversations", chatId, "messages"), msgData);
  await updateDoc(doc(firestore, "conversations", chatId), {
    lastMessage: text,
    updatedAt: serverTimestamp()
  });
};

export const listenMessages = (chatId: string, callback: (msgs: any[]) => void) => {
  const q = query(collection(firestore, "conversations", chatId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(msgs);
  });
};

export const listenGroupMessages = (communityId: string, callback: (msgs: any[]) => void) => {
  const q = query(collection(firestore, "communities", communityId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(msgs);
  });
};

export const sendGroupMessage = async (text: string, senderId: string, communityId: string, type: "TEXT" | "VOICE" | "POLL" = "TEXT", senderName: string = "Citizen") => {
  await addDoc(collection(firestore, "communities", communityId, "messages"), {
    senderId,
    senderName,
    text,
    type,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(firestore, "communities", communityId), {
    lastMessage: text,
    lastMessageAt: serverTimestamp()
  });
};

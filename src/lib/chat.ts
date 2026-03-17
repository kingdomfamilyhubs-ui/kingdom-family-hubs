import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  doc, 
  updateDoc,
  type Firestore
} from "firebase/firestore";

/**
 * Dispatches a direct message between two citizens.
 */
export const sendMessage = async (firestore: Firestore, text: string, senderId: string, receiverId: string, type: "TEXT" | "VOICE" | "POLL" = "TEXT") => {
  if (!firestore || !senderId || !receiverId) return;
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

/**
 * Listens to direct message signals.
 */
export const listenMessages = (firestore: Firestore, chatId: string, callback: (msgs: any[]) => void) => {
  if (!firestore || !chatId) return () => {};
  const q = query(collection(firestore, "conversations", chatId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(msgs);
  });
};

/**
 * Listens to community-wide broadcast signals.
 */
export const listenGroupMessages = (firestore: Firestore, communityId: string, callback: (msgs: any[]) => void) => {
  if (!firestore || !communityId) return () => {};
  const q = query(collection(firestore, "communities", communityId, "messages"), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(msgs);
  });
};

/**
 * Dispatches a message to a community sector.
 */
export const sendGroupMessage = async (firestore: Firestore, text: string, senderId: string, communityId: string, type: "TEXT" | "VOICE" | "POLL" = "TEXT", senderName: string = "Citizen") => {
  if (!firestore || !communityId) return;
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


import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  doc, 
  updateDoc,
  type Firestore,
  getDocs,
  setDoc,
  where
} from "firebase/firestore";

/**
 * @fileOverview Bible Companion Grid Logic
 * Manages persistence for conversations, saved scriptures, and journal entries.
 */

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  createdAt: any;
}

export const createCompanionConversation = async (firestore: Firestore, userId: string, initialPrompt: string) => {
  const convoRef = doc(collection(firestore, "users", userId, "bible_conversations"));
  const title = initialPrompt.length > 30 ? initialPrompt.substring(0, 30) + "..." : initialPrompt;
  
  await setDoc(convoRef, {
    id: convoRef.id,
    userId,
    title,
    lastMessage: initialPrompt,
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp()
  });
  
  return convoRef.id;
};

export const saveCompanionMessage = async (
  firestore: Firestore, 
  userId: string, 
  convoId: string, 
  role: 'user' | 'model', 
  content: string
) => {
  const msgRef = collection(firestore, "users", userId, "bible_conversations", convoId, "messages");
  await addDoc(msgRef, {
    role,
    content,
    createdAt: serverTimestamp()
  });
  
  await updateDoc(doc(firestore, "users", userId, "bible_conversations", convoId), {
    lastMessage: content.substring(0, 100),
    updatedAt: serverTimestamp()
  });
};

export const getConversationHistory = async (firestore: Firestore, userId: string, convoId: string) => {
  const q = query(
    collection(firestore, "users", userId, "bible_conversations", convoId, "messages"),
    orderBy("createdAt", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    role: d.data().role,
    content: d.data().content
  }));
};

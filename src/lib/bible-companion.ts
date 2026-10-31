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
  where,
  getDoc,
  arrayUnion
} from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

/**
 * @fileOverview Bible Companion Grid Logic
 * Manages persistence for conversations, streaks, and maturity progress.
 * UPDATED: Hardened with non-blocking mutations to prevent grid assertion failures.
 */

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  createdAt: any;
}

export const createCompanionConversation = async (firestore: Firestore, userId: string, initialPrompt: string) => {
  const convoRef = doc(collection(firestore, "users", userId, "bible_conversations"));
  const title = initialPrompt.length > 40 ? initialPrompt.substring(0, 40) + "..." : initialPrompt;
  
  setDocumentNonBlocking(convoRef, {
    id: convoRef.id,
    userId,
    title,
    lastMessage: initialPrompt,
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp()
  }, { merge: true });
  
  return convoRef.id;
};

export const saveCompanionMessage = (
  firestore: Firestore, 
  userId: string, 
  convoId: string, 
  role: 'user' | 'model', 
  content: string
) => {
  const msgRef = collection(firestore, "users", userId, "bible_conversations", convoId, "messages");
  
  addDocumentNonBlocking(msgRef, {
    role,
    content,
    createdAt: serverTimestamp()
  });
  
  // Extract summary if it's AI JSON
  let displayMessage = content;
  if (role === 'model' && content.startsWith('{')) {
    try {
      const parsed = JSON.parse(content);
      displayMessage = parsed.answer || content;
    } catch (e) {}
  }

  updateDocumentNonBlocking(doc(firestore, "users", userId, "bible_conversations", convoId), {
    lastMessage: displayMessage.substring(0, 100),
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

/**
 * Maturity Progress Logic
 */
export const getMaturityProgress = async (firestore: Firestore, userId: string) => {
  const ref = doc(firestore, "users", userId, "growthProgress", "current");
  const snap = await getDoc(ref);
  if (!snap.exists()) return { level: 1, stage: "FOUNDATION", progress: 0, completedTopics: [] };
  return snap.data();
};

export const updateMaturityProgress = (firestore: Firestore, userId: string, topic: string) => {
  const ref = doc(firestore, "users", userId, "growthProgress", "current");
  updateDocumentNonBlocking(ref, {
    completedTopics: arrayUnion(topic),
    updatedAt: serverTimestamp()
  });
};

import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc,
  type Firestore,
  increment
} from "firebase/firestore";

/**
 * Tactical logic for GIFGC Live Broadcast synchronization.
 * Updated to align with 'liveSessions' protocol.
 */

export const createLiveSession = async (firestore: Firestore, id: string, data: any) => {
  const sessionRef = doc(firestore, "liveSessions", id);
  await setDoc(sessionRef, {
    ...data,
    id,
    status: "LIVE",
    viewerCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return id;
};

export const joinLiveSession = async (firestore: Firestore, sessionId: string, userId: string, userName: string) => {
  const participantRef = doc(firestore, "liveSessions", sessionId, "participants", userId);
  await setDoc(participantRef, {
    userId,
    userName,
    joinedAt: serverTimestamp(),
    handRaised: false,
    isApproved: false
  });
  
  await updateDoc(doc(firestore, "liveSessions", sessionId), {
    viewerCount: increment(1)
  });
};

export const leaveLiveSession = async (firestore: Firestore, sessionId: string, userId: string) => {
  try {
    await deleteDoc(doc(firestore, "liveSessions", sessionId, "participants", userId));
    await updateDoc(doc(firestore, "liveSessions", sessionId), {
      viewerCount: increment(-1)
    });
  } catch (e) {
    console.error("Signal termination error:", e);
  }
};

export const sendLiveReaction = async (firestore: Firestore, sessionId: string, emoji: string) => {
  await addDoc(collection(firestore, "liveSessions", sessionId, "reactions"), {
    emoji,
    createdAt: serverTimestamp()
  });
};

export const raiseHandSignal = async (firestore: Firestore, sessionId: string, userId: string, status: boolean) => {
  await updateDoc(doc(firestore, "liveSessions", sessionId, "participants", userId), {
    handRaised: status,
    updatedAt: serverTimestamp()
  });
};

export const approveToSpeak = async (firestore: Firestore, sessionId: string, userId: string, status: boolean) => {
  await updateDoc(doc(firestore, "liveSessions", sessionId, "participants", userId), {
    isApproved: status,
    updatedAt: serverTimestamp()
  });
};

export const endLiveSession = async (firestore: Firestore, sessionId: string) => {
  await updateDoc(doc(firestore, "liveSessions", sessionId), {
    status: "ENDED",
    endedAt: serverTimestamp()
  });
};

/**
 * Dispatches a message to the live session broadcast.
 */
export const sendLiveMessage = async (firestore: Firestore, sessionId: string, text: string, sender: string) => {
  await addDoc(collection(firestore, "liveSessions", sessionId, "messages"), {
    text,
    sender,
    createdAt: serverTimestamp(),
  });
};

/**
 * Listens for live messages in a session.
 */
export const listenLiveMessages = (firestore: Firestore, sessionId: string, callback: (msgs: any[]) => void) => {
  const q = query(
    collection(firestore, "liveSessions", sessionId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  });
};

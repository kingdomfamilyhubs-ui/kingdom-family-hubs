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
 */

export const createLiveSession = async (firestore: Firestore, hostId: string, hostName: string, title: string) => {
  const sessionId = doc(collection(firestore, "live_sessions")).id;
  const sessionRef = doc(firestore, "live_sessions", sessionId);
  
  await setDoc(sessionRef, {
    id: sessionId,
    hostId,
    hostName,
    title,
    status: "LIVE",
    viewerCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  return sessionId;
};

export const joinLiveSession = async (firestore: Firestore, sessionId: string, userId: string, userName: string) => {
  const participantRef = doc(firestore, "live_sessions", sessionId, "participants", userId);
  await setDoc(participantRef, {
    userId,
    userName,
    joinedAt: serverTimestamp(),
    handRaised: false,
    isApproved: false
  });
  
  await updateDoc(doc(firestore, "live_sessions", sessionId), {
    viewerCount: increment(1)
  });
};

export const leaveLiveSession = async (firestore: Firestore, sessionId: string, userId: string) => {
  try {
    await deleteDoc(doc(firestore, "live_sessions", sessionId, "participants", userId));
    await updateDoc(doc(firestore, "live_sessions", sessionId), {
      viewerCount: increment(-1)
    });
  } catch (e) {
    console.error("Signal termination error:", e);
  }
};

export const sendLiveReaction = async (firestore: Firestore, sessionId: string, emoji: string) => {
  await addDoc(collection(firestore, "live_sessions", sessionId, "reactions"), {
    emoji,
    createdAt: serverTimestamp()
  });
};

export const raiseHandSignal = async (firestore: Firestore, sessionId: string, userId: string, status: boolean) => {
  await updateDoc(doc(firestore, "live_sessions", sessionId, "participants", userId), {
    handRaised: status,
    updatedAt: serverTimestamp()
  });
};

export const approveToSpeak = async (firestore: Firestore, sessionId: string, userId: string, status: boolean) => {
  await updateDoc(doc(firestore, "live_sessions", sessionId, "participants", userId), {
    isApproved: status,
    updatedAt: serverTimestamp()
  });
};

export const endLiveSession = async (firestore: Firestore, sessionId: string) => {
  await updateDoc(doc(firestore, "live_sessions", sessionId), {
    status: "ENDED",
    endedAt: serverTimestamp()
  });
};

/**
 * Dispatches a message to the live session broadcast.
 */
export const sendLiveMessage = async (firestore: Firestore, sessionId: string, text: string, sender: string) => {
  await addDoc(collection(firestore, "live_sessions", sessionId, "messages"), {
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
    collection(firestore, "live_sessions", sessionId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  });
};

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
  increment,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";

/**
 * Tactical logic for GIFGC Live Broadcast synchronization.
 * Updated to align with 'liveSessions' protocol and external media.
 */

export const createLiveSession = async (firestore: Firestore, id: string, data: any) => {
  const sessionRef = doc(firestore, "liveSessions", id);
  await setDoc(sessionRef, {
    ...data,
    id,
    status: data.status || "LIVE",
    type: data.type || "WEBRTC",
    viewerCount: 0,
    likes: [],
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
    const sessionRef = doc(firestore, "liveSessions", sessionId);
    await deleteDoc(doc(sessionRef, "participants", userId));
    await updateDoc(sessionRef, {
      viewerCount: increment(-1)
    });
  } catch (e) {
    console.error("Signal termination error:", e);
  }
};

export const toggleLikeBroadcast = async (firestore: Firestore, sessionId: string, userId: string, hasLiked: boolean) => {
  const sessionRef = doc(firestore, "liveSessions", sessionId);
  await updateDoc(sessionRef, {
    likes: hasLiked ? arrayRemove(userId) : arrayUnion(userId)
  });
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

export const sendLiveMessage = async (firestore: Firestore, sessionId: string, text: string, sender: string) => {
  await addDoc(collection(firestore, "liveSessions", sessionId, "messages"), {
    text,
    sender,
    createdAt: serverTimestamp(),
  });
};

export const listenLiveMessages = (firestore: Firestore, sessionId: string, callback: (msgs: any[]) => void) => {
  const q = query(
    collection(firestore, "liveSessions", sessionId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  });
};

/**
 * Parses external video signals for embed compatibility.
 * Enhanced with Stealth Parameters to hide external branding and UI.
 * Forces high-fidelity autoplay and hides controls for institutional standards.
 */
export const getEmbedUrl = (url: string) => {
  if (!url) return "";
  
  // YouTube Stealth Protocol
  // controls=0: Hide play/seek bar
  // modestbranding=1: Hide YouTube logo in bar (minimal logo in corner may remain per YouTube API)
  // rel=0: No related videos at end
  // iv_load_policy=3: Hide video annotations
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/|live\/)|youtu\.be\/|m\.youtube\.com\/watch\?v=)([^"&?\/\s]{11})/;
  const ytMatch = url.match(ytRegex);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=0&controls=0&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0&enablejsapi=1&disablekb=1`;
  }

  // Vimeo Stealth Protocol
  if (url.includes("vimeo.com/")) {
    const id = url.split("/").pop()?.split("?")[0];
    return `https://player.vimeo.com/video/${id}?autoplay=1&muted=0&badge=0&autopause=0&title=0&byline=0&portrait=0&controls=0`;
  }
  
  // Facebook Stealth Signal
  if (url.includes("facebook.com/")) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&t=0&autoplay=true&controls=false`;
  }
  
  return url;
};

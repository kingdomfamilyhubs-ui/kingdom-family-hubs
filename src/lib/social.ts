import { 
  Firestore, 
  doc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  serverTimestamp, 
  increment,
  writeBatch,
  getDoc,
  setDoc,
  addDoc
} from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";

/**
 * @fileOverview Sovereign Social Relationship Engine
 * Manages follows, post creation, and counter synchronization.
 */

/**
 * Toggles a social alignment between two citizens.
 */
export const toggleFollow = async (firestore: Firestore, currentUserId: string, targetUserId: string, isFollowing: boolean) => {
  if (currentUserId === targetUserId) return;

  const batch = writeBatch(firestore);
  
  const followingRef = doc(firestore, "users", currentUserId, "following", targetUserId);
  const followerRef = doc(firestore, "users", targetUserId, "followers", currentUserId);
  
  const currentUserRef = doc(firestore, "users", currentUserId);
  const targetUserRef = doc(firestore, "users", targetUserId);

  if (isFollowing) {
    batch.delete(followingRef);
    batch.delete(followerRef);
    batch.set(currentUserRef, { followingCount: increment(-1) }, { merge: true });
    batch.set(targetUserRef, { followersCount: increment(-1) }, { merge: true });
  } else {
    batch.set(followingRef, { createdAt: serverTimestamp() });
    batch.set(followerRef, { createdAt: serverTimestamp() });
    batch.set(currentUserRef, { followingCount: increment(1) }, { merge: true });
    batch.set(targetUserRef, { followersCount: increment(1) }, { merge: true });
  }

  await batch.commit();
};

/**
 * Verifies if a unique handle coordinate is available in the grid.
 */
export const checkUsernameUnique = async (firestore: Firestore, username: string, excludeUid?: string) => {
  const q = query(collection(firestore, "users"), where("username", "==", username.toLowerCase()));
  const snap = await getDocs(q);
  if (snap.empty) return true;
  if (excludeUid && snap.docs[0].id === excludeUid) return true;
  return false;
};

/**
 * Archives a post signal in the global content repository (Non-Blocking).
 */
export const createPost = (firestore: Firestore, postData: any) => {
  const postRef = doc(collection(firestore, "posts"));
  const postId = postRef.id;
  
  setDocumentNonBlocking(postRef, {
    ...postData,
    id: postId,
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    createdAt: serverTimestamp()
  }, { merge: true });

  const userRef = doc(firestore, "users", postData.userId);
  updateDocumentNonBlocking(userRef, { postsCount: increment(1) });
  
  return postId;
};

/**
 * Archives a story signal in the global repository (Non-Blocking).
 */
export const createStory = (firestore: Firestore, storyData: any) => {
  const storyRef = doc(collection(firestore, "stories"));
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  setDocumentNonBlocking(storyRef, {
    ...storyData,
    id: storyRef.id,
    expiresAt: expiresAt.toISOString(),
    createdAt: serverTimestamp()
  }, { merge: true });

  return storyRef.id;
};

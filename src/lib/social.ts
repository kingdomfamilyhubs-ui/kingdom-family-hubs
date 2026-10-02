
import { 
  Firestore, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  serverTimestamp, 
  increment,
  writeBatch
} from "firebase/firestore";

/**
 * @fileOverview Social Synchronization Logic
 * Handles follow relationships, post creation, and counter integrity.
 */

export const toggleFollow = async (firestore: Firestore, currentUserId: string, targetUserId: string, isFollowing: boolean) => {
  if (currentUserId === targetUserId) return;

  const batch = writeBatch(firestore);
  
  const followingRef = doc(firestore, "users", currentUserId, "following", targetUserId);
  const followerRef = doc(firestore, "users", targetUserId, "followers", currentUserId);
  
  const currentUserRef = doc(firestore, "users", currentUserId);
  const targetUserRef = doc(firestore, "users", targetUserId);

  if (isFollowing) {
    // UNFOLLOW
    batch.delete(followingRef);
    batch.delete(followerRef);
    batch.update(currentUserRef, { followingCount: increment(-1) });
    batch.update(targetUserRef, { followersCount: increment(-1) });
  } else {
    // FOLLOW
    batch.set(followingRef, { createdAt: serverTimestamp() });
    batch.set(followerRef, { createdAt: serverTimestamp() });
    batch.update(currentUserRef, { followingCount: increment(1) });
    batch.update(targetUserRef, { followersCount: increment(1) });
  }

  await batch.commit();
};

export const checkUsernameUnique = async (firestore: Firestore, username: string, excludeUid?: string) => {
  const q = query(collection(firestore, "users"), where("username", "==", username.toLowerCase()));
  const snap = await getDocs(q);
  if (snap.empty) return true;
  if (excludeUid && snap.docs[0].id === excludeUid) return true;
  return false;
};

export const createPost = async (firestore: Firestore, postData: any) => {
  const postRef = doc(collection(firestore, "posts"));
  const postId = postRef.id;
  
  await setDoc(postRef, {
    ...postData,
    postId,
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    createdAt: serverTimestamp()
  });

  const userRef = doc(firestore, "users", postData.authorId);
  await updateDoc(userRef, { postsCount: increment(1) });
  
  return postId;
};

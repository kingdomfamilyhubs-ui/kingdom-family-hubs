/**
 * @fileOverview Visitor Centre Intelligence Engine
 * Handles the complete digital journey for Kingdom citizens and guests.
 * Manages CRM, Discipleship, and Follow-Up protocols.
 */

import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  Timestamp,
  increment
} from "firebase/firestore";

export type VisitorType = "LOCAL" | "INTERNATIONAL" | "ONLINE" | "EVENT" | "RETURNING";

export interface VisitorJourneyStage {
  id: string;
  label: string;
  order: number;
  status: "PENDING" | "COMPLETED" | "ACTIVE";
  completedAt?: any;
}

export const JOURNEY_STAGES: VisitorJourneyStage[] = [
  { id: "REGISTERED", label: "Registered", order: 1, status: "PENDING" },
  { id: "WELCOMED", label: "Welcomed", order: 2, status: "PENDING" },
  { id: "CONNECTED", label: "Connected", order: 3, status: "PENDING" },
  { id: "MINISTERED", label: "Ministered To", order: 4, status: "PENDING" },
  { id: "PRAYED", label: "Prayer & Care", order: 5, status: "PENDING" },
  { id: "MENTORED", label: "Mentor Assigned", order: 6, status: "PENDING" },
  { id: "FOUNDATION", label: "Foundation Class", order: 7, status: "PENDING" },
  { id: "HUB_JOINED", label: "Family Hub", order: 8, status: "PENDING" },
  { id: "MEMBERSHIP", label: "Membership", order: 9, status: "PENDING" },
  { id: "SERVING", label: "Serving", order: 10, status: "PENDING" },
  { id: "DEPLOYED", label: "Deployment", order: 11, status: "PENDING" }
];

/**
 * Initializes a new visitor record in the grid.
 */
export async function initializeVisitor(firestore: Firestore, visitorData: any) {
  const userId = visitorData.userId;
  const visitorRef = doc(firestore, "visitors", userId);

  const initialJourney = JOURNEY_STAGES.map(s => ({
    ...s,
    status: s.order === 1 ? "COMPLETED" : "PENDING",
    completedAt: s.order === 1 ? new Date() : null
  }));

  const payload = {
    ...visitorData,
    id: userId,
    status: "ACTIVE",
    currentJourneyStage: "REGISTERED",
    journey: initialJourney,
    journeyStartedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastContactedAt: null,
    nextFollowUpAt: null
  };

  await setDoc(visitorRef, payload);
  
  // 1. Create first task: Make Contact
  await addDoc(collection(firestore, "followup_tasks"), {
    visitorId: userId,
    visitorName: visitorData.fullName,
    task: "Make first contact & Welcome",
    assignedTo: "Visitor Care Team",
    priority: "HIGH",
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    status: "PENDING",
    createdAt: serverTimestamp()
  });

  // 2. Dispatch First Handshake Notification to User
  await addDoc(collection(firestore, "users", userId, "notifications"), {
    title: "Welcome to the Hub",
    message: `Greetings saint, Saint ${visitorData.fullName}! Your identity has been archived in the Kingdom Family Hub grid. We are excited to walk this journey with you. Check your 'My Journey' tab to begin orientation.`,
    type: "SUCCESS",
    read: false,
    createdAt: serverTimestamp()
  });

  return userId;
}

/**
 * Registers a visitor for an in-person church service.
 */
export async function registerForService(firestore: Firestore, userId: string, data: any) {
  const regId = `SR-${userId}-${Date.now()}`;
  await setDoc(doc(firestore, "service_registrations", regId), {
    ...data,
    id: regId,
    userId,
    status: "REGISTERED",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return regId;
}

/**
 * Calculates days elapsed since journey start using server timestamp.
 */
export function calculateDaysElapsed(startedAt: any): number {
  if (!startedAt) return 0;
  const start = startedAt instanceof Timestamp ? startedAt.toDate() : new Date(startedAt);
  const now = new Date();
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Dispatches a membership application signal.
 */
export async function submitMembershipApplication(firestore: Firestore, userId: string, data: any) {
  const appId = `APP-${userId}-${Date.now()}`;
  await setDoc(doc(firestore, "membership_applications", appId), {
    ...data,
    id: appId,
    userId,
    status: "PENDING",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  // Update User state
  await updateDoc(doc(firestore, "users", userId), {
    membershipStatus: "APPLIED",
    updatedAt: serverTimestamp()
  });

  return appId;
}

/**
 * Core Conversion Logic: Visitor to Citizen.
 */
export async function convertVisitorToCitizen(firestore: Firestore, userId: string, adminId: string, membershipId: string) {
  const userRef = doc(firestore, "users", userId);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) throw new Error("Citizen identity not found.");

  const userData = userSnap.data();

  // 1. Update Core User Record
  await updateDoc(userRef, {
    accountType: "CITIZEN",
    membershipStatus: "APPROVED",
    membershipId,
    membershipDate: serverTimestamp(),
    roleId: "Member",
    updatedAt: serverTimestamp()
  });

  // 2. Synchronize Public Profile
  await setDoc(doc(firestore, "profiles", userId), {
    id: userId,
    fullName: userData.displayName || userData.fullName,
    email: userData.email,
    photoURL: userData.profilePhotoUrl || "",
    roleId: "Member",
    status: "Active",
    city: userData.location || "",
    countryOfResidence: userData.countryOfResidence || userData.location || "",
    isVerified: true,
    membershipId,
    createdAt: userData.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp()
  }, { merge: true });

  // 3. Audit Log
  await addDoc(collection(firestore, "membership_audit_logs"), {
    userId,
    action: "CONVERSION_APPROVED",
    adminId,
    timestamp: serverTimestamp()
  });
}

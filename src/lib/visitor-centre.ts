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
  Timestamp,
  increment
} from "firebase/firestore";

export type VisitorType = "LOCAL" | "INTERNATIONAL" | "ONLINE" | "EVENT" | "RETURNING";

export interface VisitorJourneyStage {
  id: string;
  label: string;
  order: number;
  status: "PENDING" | "COMPLETED" | "ACTIVE";
  completedAt?: Date;
  responsiblePerson?: string;
  notes?: string;
}

export const JOURNEY_STAGES: VisitorJourneyStage[] = [
  { id: "REGISTERED", label: "Registered", order: 1, status: "PENDING" },
  { id: "WELCOMED", label: "Welcomed", order: 2, status: "PENDING" },
  { id: "CONTACTED", label: "Contacted", order: 3, status: "PENDING" },
  { id: "CONNECTED", label: "Connected", order: 4, status: "PENDING" },
  { id: "MINISTERED", label: "Ministered To", order: 5, status: "PENDING" },
  { id: "PRAYED", label: "Prayer & Care", order: 6, status: "PENDING" },
  { id: "MENTORED", label: "Mentor Assigned", order: 7, status: "PENDING" },
  { id: "FOUNDATION", label: "Foundation Class", order: 8, status: "PENDING" },
  { id: "HUB_JOINED", label: "Family Hub", order: 9, status: "PENDING" },
  { id: "MEMBERSHIP", label: "Membership ready", order: 10, status: "PENDING" },
  { id: "SERVING", label: "Serving", order: 11, status: "PENDING" },
  { id: "DEPLOYED", label: "Deployment", order: 12, status: "PENDING" }
];

/**
 * Initializes a new visitor record in the grid.
 */
export async function initializeVisitor(firestore: Firestore, visitorData: any) {
  const visitorId = `VC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const visitorRef = doc(firestore, "visitors", visitorId);

  const initialJourney = JOURNEY_STAGES.map(s => ({
    ...s,
    status: s.order === 1 ? "COMPLETED" : "PENDING",
    completedAt: s.order === 1 ? new Date() : null
  }));

  const payload = {
    ...visitorData,
    id: visitorId,
    status: "ACTIVE",
    currentJourneyStage: "REGISTERED",
    journey: initialJourney,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastContactedAt: null,
    nextFollowUpAt: null
  };

  await setDoc(visitorRef, payload);
  
  // Create first task: Welcome Message
  await createTask(firestore, {
    visitorId,
    visitorName: visitorData.fullName || `${visitorData.firstName} ${visitorData.lastName}`,
    task: "Make first contact & Welcome",
    assignedTo: "Visitor Care Team",
    priority: "HIGH",
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day out
  });

  return visitorId;
}

/**
 * Updates a visitor's journey stage.
 */
export async function updateJourneyStage(firestore: Firestore, visitorId: string, stageId: string, notes: string = "") {
  const visitorRef = doc(firestore, "visitors", visitorId);
  const snap = await getDoc(visitorRef);
  if (!snap.exists()) return;

  const data = snap.data();
  const nextJourney = data.journey.map((s: any) => {
    if (s.id === stageId) {
      return {
        ...s,
        status: "COMPLETED",
        completedAt: new Date(),
        notes
      };
    }
    return s;
  });

  await updateDoc(visitorRef, {
    journey: nextJourney,
    currentJourneyStage: stageId,
    updatedAt: serverTimestamp()
  });
}

/**
 * Internal Task Creation Protocol
 */
export async function createTask(firestore: Firestore, taskData: any) {
  const tasksCol = collection(firestore, "followup_tasks");
  await addDoc(tasksCol, {
    ...taskData,
    status: "PENDING",
    createdAt: serverTimestamp()
  });
}

/**
 * Retrieve personalized visitor dossier
 */
export async function getVisitorByUserId(firestore: Firestore, userId: string) {
  const q = query(collection(firestore, "visitors"), where("userId", "==", userId), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

async function getDocs(q: any) {
  const { getDocs } = await import("firebase/firestore");
  return getDocs(q);
}

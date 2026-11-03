
import "server-only";

import {
  getApps,
  initializeApp,
  cert,
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const apps = getApps();

const app =
  apps.length > 0
    ? apps[0]
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY
            ?.replace(/\\n/g, "\n"),
        }),
      });

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);

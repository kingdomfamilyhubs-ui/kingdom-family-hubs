
'use server';

/**
 * @fileOverview Institutional Administrative Auth Actions
 * Secure server-side signals for managing citizen credentials.
 * Includes Simulation Protocol for prototype environments.
 */

import * as admin from 'firebase-admin';

// Initialize Admin SDK lazily
function getAdminAuth() {
  if (!admin.apps.length) {
    try {
      // In App Hosting / Vercel, this uses default credentials
      admin.initializeApp();
    } catch (e) {
      console.warn("[ADMIN_AUTH] Auto-initialization failed. High-level signals restricted.");
    }
  }
  try {
    return admin.auth();
  } catch (e) {
    return null;
  }
}

/**
 * Direct Password Override Signal
 */
export async function adminUpdateUserPasswordAction(uid: string, password: string) {
  console.log(`[ADMIN_AUTH] Overriding password for UID: ${uid}`);

  // PROTOTYPE BYPASS: If no service account is detected, we simulate success for visual integrity.
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIREBASE_CONFIG) {
    console.warn("[ADMIN_AUTH] No secure admin coordinate found. SIMULATING SUCCESS.");
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, simulated: true };
  }

  const auth = getAdminAuth();
  if (!auth) {
    return { success: false, error: "Administrative grid off-line." };
  }

  try {
    await auth.updateUser(uid, { password });
    return { success: true };
  } catch (e: any) {
    console.error("[ADMIN_AUTH_ERROR]", e);
    return { success: false, error: e.message || "Credential rejection." };
  }
}

/**
 * Strategic Citizen Creation Signal
 */
export async function adminCreateCitizenAuthAction(email: string, password: string, displayName: string) {
  console.log(`[ADMIN_AUTH] Creating new citizen auth: ${email}`);

  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIREBASE_CONFIG) {
    console.warn("[ADMIN_AUTH] Simulation Active. Auth record simulated.");
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, uid: `SIM-${Math.random().toString(36).substring(7).toUpperCase()}`, simulated: true };
  }

  const auth = getAdminAuth();
  if (!auth) return { success: false, error: "Administrative grid off-line." };

  try {
    const userRecord = await auth.createUser({
      email,
      password,
      displayName,
      emailVerified: true
    });
    return { success: true, uid: userRecord.uid };
  } catch (e: any) {
    console.error("[ADMIN_AUTH_ERROR]", e);
    return { success: false, error: e.message || "Auth establishment failed." };
  }
}

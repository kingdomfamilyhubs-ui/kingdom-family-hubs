
'use server';

/**
 * @fileOverview Institutional Administrative Auth Actions
 * Secure server-side signals for managing citizen credentials.
 * Includes Simulation Protocol for prototype environments.
 */

import { adminAuth } from "@/lib/firebase/admin";

/**
 * Direct Password Override Signal
 */
export async function adminUpdateUserPasswordAction(uid: string, password: string) {
  console.log(`[ADMIN_AUTH] Overriding password for UID: ${uid}`);

  // PROTOTYPE BYPASS: If no service account is detected and we aren't in a real cloud env, simulate.
  if (!process.env.FIREBASE_PROJECT_ID && !process.env.FIREBASE_CONFIG && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.warn("[ADMIN_AUTH] No secure admin coordinate found. SIMULATING SUCCESS.");
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, simulated: true };
  }

  try {
    await adminAuth.updateUser(uid, { password });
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

  if (!process.env.FIREBASE_PROJECT_ID && !process.env.FIREBASE_CONFIG && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.warn("[ADMIN_AUTH] Simulation Active. Auth record simulated.");
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, uid: `SIM-${Math.random().toString(36).substring(7).toUpperCase()}`, simulated: true };
  }

  try {
    const userRecord = await adminAuth.createUser({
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

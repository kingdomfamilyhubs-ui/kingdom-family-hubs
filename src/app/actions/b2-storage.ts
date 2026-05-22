'use server';

/**
 * @fileOverview Institutional Media Upload Action (Decommissioned)
 * Replaced by native Firebase Storage Protocol.
 * Use src/lib/media-vault.ts for all grid dispatches.
 */

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  console.warn(`[DECOMMISSIONED] B2 signal attempted for ${id}. Redirecting to Firebase Protocol.`);
  return { 
    success: false, 
    error: 'B2 storage grid is no longer active. Use Firebase Storage.' 
  };
}

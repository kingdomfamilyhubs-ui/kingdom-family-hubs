'use server';

/**
 * @fileOverview Institutional Media Upload Action (Decommissioned)
 * This action has been replaced by the native Firebase Storage Protocol.
 * Binary assets are now synchronized directly from the client terminal to the global grid.
 */

export async function uploadToCloudinary(base64Data: string, publicId: string) {
  console.warn(`[DECOMMISSIONED] Cloudinary signal attempted for ${publicId}. Redirecting to Firebase Protocol.`);
  return { 
    success: false, 
    error: 'Cloudinary signal grid is no longer active. Use Firebase Storage.' 
  };
}

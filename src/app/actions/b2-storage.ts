
'use server';

/**
 * @fileOverview Institutional Backblaze B2 Native Gateway
 * Optimized for direct cloud dispatch from server-side environment.
 * Serves as the "Firebase Function" equivalent in the App -> Function -> B2 flow.
 */

import b2 from '@/lib/backblaze-config';

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const bucketId = "66f6d7dd78fe41a197e00319";
    const bucketName = "familyhubs";

    console.log(`[B2_GATEWAY] Initiating authorization handshake for signal: ${id}`);

    // 1. AUTHORIZE GRID ACCESS (Native SDK)
    await b2.authorize();
    console.log("Authorized");
    
    // 2. REQUEST UPLOAD COORDINATES
    const uploadUrlResponse = await b2.getUploadUrl({
      bucketId: bucketId,
    });

    const uploadUrl = uploadUrlResponse.data.uploadUrl;
    const uploadAuthToken = uploadUrlResponse.data.authorizationToken;

    // 3. PREPARE BINARY SIGNAL
    // Strip Data URI prefix if present
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const fileData = Buffer.from(base64Content, 'base64');
    
    // 4. DISPATCH PAYLOAD
    const response = await b2.uploadFile({
      uploadUrl,
      uploadAuthToken,
      fileName: id,
      data: fileData,
      contentType: contentType,
    });

    console.log(`[B2_DISPATCH_COMPLETE] Signal established for: ${id}`);
    
    // 5. CONSTRUCT S3-COMPATIBLE PUBLIC COORDINATE
    // Format required for high-velocity global grid resolution
    const publicUrl = `https://f005.backblazeb2.com/file/${bucketName}/${id}`;
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_NATIVE_ERROR] Transmission interference:", error);
    // Explicitly returning the error to the client terminal for transparency
    return { 
      success: false, 
      error: error.response?.data?.message || error.message || "Failed to establish cloud coordinate." 
    };
  }
}

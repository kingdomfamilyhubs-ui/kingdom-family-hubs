'use server';

/**
 * @fileOverview Institutional Backblaze B2 Native Gateway
 * Mirroring the authoritative snippet for binary signal dispatch.
 * Targeted for bucket: familyhubs (ID: 66f6d7dd78fe41a197e00319)
 */

import b2 from '@/lib/backblaze-config';

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const bucketId = "66f6d7dd78fe41a197e00319";
    const bucketName = "familyhubs";

    // 1. AUTHORIZE GRID ACCESS
    await b2.authorize();
    console.log("Authorized");
    
    // 2. REQUEST UPLOAD COORDINATES
    const uploadUrlResponse = await b2.getUploadUrl({
      bucketId: bucketId,
    });

    const uploadUrl = uploadUrlResponse.data.uploadUrl;
    const uploadAuthToken = uploadUrlResponse.data.authorizationToken;

    // 3. PREPARE BINARY SIGNAL
    // Convert base64 to Buffer for the B2 SDK (Server-side equivalent of arrayBuffer)
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const fileData = Buffer.from(base64Content, 'base64');
    
    // Mission Path: Organization of institutional assets
    const key = `kingdom_hub_assets/${id}`;
    
    // 4. DISPATCH PAYLOAD
    const response = await b2.uploadFile({
      uploadUrl,
      uploadAuthToken,
      fileName: key,
      data: fileData,
      contentType: contentType,
    });

    console.log(`[B2_DISPATCH_COMPLETE] Signal established for: ${key}`);
    console.log(response.data);
    
    // 5. CONSTRUCT HIGH-FIDELITY FRIENDLY URL (S3 COMPATIBLE)
    // Primary coordinate format for global grid resolution
    const publicUrl = `https://f005.backblazeb2.com/file/${bucketName}/${key}`;
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_NATIVE_ERROR] Transmission interference:", error);
    return { success: false, error: error.message || "Failed to establish cloud coordinate." };
  }
}

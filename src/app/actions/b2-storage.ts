'use server';

/**
 * @fileOverview Institutional Backblaze B2 Native Gateway
 * Optimized for high-fidelity cloud dispatch using the native B2 SDK.
 * Coordinates targeted for bucket: familyhubs (ID: 66f6d7dd78fe41a197e00319)
 */

import b2 from '@/lib/backblaze-config';

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const bucketId = process.env.B2_BUCKET_ID || "66f6d7dd78fe41a197e00319";
    const bucketName = process.env.B2_BUCKET_NAME || "familyhubs";

    if (!bucketId || !bucketName) {
      throw new Error("Institutional storage coordinates missing in environment.");
    }

    // 1. AUTHORIZE GRID ACCESS
    // Following institutional code snippet for verified authorization.
    await b2.authorize();
    console.log("Authorized");
    
    // 2. REQUEST UPLOAD COORDINATES
    const { data: { uploadUrl, authorizationToken } } = await b2.getUploadUrl({
      bucketId: bucketId,
    });

    // 3. PREPARE BINARY SIGNAL
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(base64Content, 'base64');
    
    // Mission Path: Organization of institutional assets
    const key = `kingdom_hub_assets/${id}`;
    
    // 4. DISPATCH PAYLOAD
    await b2.uploadFile({
      uploadUrl,
      uploadAuthToken: authorizationToken,
      fileName: key,
      data: buffer,
      contentType: contentType,
    });
    
    // 5. CONSTRUCT HIGH-FIDELITY FRIENDLY URL (S3 COMPATIBLE)
    // Format: https://f005.backblazeb2.com/file/familyhubs/key
    const publicUrl = `${process.env.B2_DOWNLOAD_URL}/file/${bucketName}/${key}`;
    
    console.log(`[B2_NATIVE] Signal archived at: ${publicUrl}`);
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_NATIVE_ERROR] Transmission interference:", error);
    return { success: false, error: error.message || "Failed to establish cloud coordinate." };
  }
}

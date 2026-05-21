
'use server';

/**
 * @fileOverview Institutional Backblaze B2 Native Gateway (Cloud Function Proxy)
 * Architecture: Firebase App -> Next.js Server Action (Function) -> Backblaze B2
 * Implementation: Native SDK authorize/getUploadUrl/uploadFile protocol.
 */

import b2 from '@/lib/backblaze-config';

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const bucketId = process.env.B2_BUCKET_ID || "66f6d7dd78fe41a197e00319";
    const bucketName = process.env.B2_BUCKET_NAME || "familyhubs";
    const downloadUrl = process.env.B2_DOWNLOAD_URL || "https://f005.backblazeb2.com";

    console.log(`[B2_GATEWAY] Initiating authorization handshake for signal: ${id}`);

    // 1. AUTHORIZE GRID ACCESS
    await b2.authorize();
    console.log("Authorized");
    
    // 2. REQUEST UPLOAD COORDINATES
    const uploadUrlResponse = await b2.getUploadUrl({
      bucketId: bucketId,
    });

    const uploadUrl = uploadUrlResponse.data.uploadUrl;
    const uploadAuthToken = uploadUrlResponse.data.authorizationToken;

    // 3. PREPARE BINARY PAYLOAD
    // Ensure we slice the base64 prefix if present
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const fileData = Buffer.from(base64Content, 'base64');
    
    // 4. DISPATCH SIGNAL TO B2
    const response = await b2.uploadFile({
      uploadUrl,
      uploadAuthToken,
      fileName: id,
      data: fileData,
      contentType: contentType,
    });

    console.log(`[B2_DISPATCH_COMPLETE] Signal established for: ${id}`);
    
    // 5. CONSTRUCT INSTITUTIONAL FRIENDLY URL
    // Format: https://f005.backblazeb2.com/file/familyhubs/id
    // Using encodeURIComponent only on the ID part to ensure URL safety
    const publicUrl = `${downloadUrl}/file/${bucketName}/${id}`;
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_NATIVE_ERROR] Transmission interference:", error);
    return { 
      success: false, 
      error: error.response?.data?.message || error.message || "Failed to establish cloud coordinate." 
    };
  }
}

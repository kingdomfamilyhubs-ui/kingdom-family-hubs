
'use server';

/**
 * @fileOverview Institutional Backblaze B2 Storage Gateway
 * Optimized for secure, server-side dispatch of binary signals to the cloud grid.
 * Configured for the familyhubs bucket at the iad1 (us-east-005) coordinate.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  endpoint: `https://${process.env.B2_ENDPOINT}`, // s3.us-east-005.backblazeb2.com
  credentials: {
    accessKeyId: process.env.B2_KEY_ID!,
    secretAccessKey: process.env.B2_APPLICATION_KEY!,
  },
  region: "us-east-005", // Authoritative region for iad1
});

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(base64Content, 'base64');
    const bucket = process.env.B2_BUCKET_NAME || 'familyhubs';
    
    // Mission Path: Organization of institutional assets
    const key = `kingdom_hub_assets/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });

    await s3.send(command);
    
    // Construct high-fidelity friendly URL for B2
    // B2 Friendly URL format: https://f005.backblazeb2.com/file/familyhubs/key
    const publicUrl = `${process.env.B2_DOWNLOAD_URL}/file/${bucket}/${key}`;
    
    console.log(`[B2_GATEWAY] Signal archived at: ${publicUrl}`);
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_GATEWAY_ERROR] Transmission interference:", error);
    return { success: false, error: error.message };
  }
}

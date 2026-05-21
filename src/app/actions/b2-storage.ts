
'use server';

/**
 * @fileOverview Institutional Backblaze B2 Storage Gateway
 * Handles the secure dispatch of binary signals to the cloud grid.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  endpoint: process.env.B2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.B2_KEY_ID!,
    secretAccessKey: process.env.B2_APPLICATION_KEY!,
  },
  region: process.env.B2_REGION || "us-west-004",
});

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(base64Content, 'base64');
    
    const command = new PutObjectCommand({
      Bucket: process.env.B2_BUCKET_NAME,
      Key: `kingdom_hub_assets/${id}`,
      Body: buffer,
      ContentType: contentType,
    });

    await s3.send(command);
    
    // Construct public signal coordinate
    // Format: https://f000.backblazeb2.com/file/familyhubs/kingdom_hub_assets/id
    const publicUrl = `${process.env.B2_DOWNLOAD_URL}/kingdom_hub_assets/${id}`;
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_UPLOAD_ERROR] Signal interference detected:", error);
    return { success: false, error: error.message };
  }
}

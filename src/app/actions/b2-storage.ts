
'use server';

/**
 * @fileOverview Institutional Backblaze B2 Storage Gateway
 * Handles the secure dispatch of binary signals to the cloud grid.
 * Optimized with S3-style public coordinates for maximum compatibility.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  endpoint: `https://${process.env.B2_ENDPOINT}`,
  credentials: {
    accessKeyId: process.env.B2_KEY_ID!,
    secretAccessKey: process.env.B2_APPLICATION_KEY!,
  },
  region: process.env.B2_REGION || "us-east-005",
});

export async function uploadToB2(id: string, base64Data: string, contentType: string) {
  try {
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(base64Content, 'base64');
    const bucket = process.env.B2_BUCKET_NAME || 'familyhubs';
    const key = `kingdom_hub_assets/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });

    await s3.send(command);
    
    // Construct robust S3-style public signal coordinate
    // Format: https://bucket.s3-endpoint/key
    const publicUrl = `https://${bucket}.${process.env.B2_ENDPOINT}/${key}`;
    
    return { success: true, url: publicUrl };
  } catch (error: any) {
    console.error("[B2_UPLOAD_ERROR] Signal interference detected:", error);
    return { success: false, error: error.message };
  }
}

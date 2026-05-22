'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles the secure transmission of binary payloads to the Cloudflare grid.
 * Optimized for 100% acoustic and visual signal reliability.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// AUTHORITATIVE TIMEOUT: 5 Minutes for high-fidelity briefings
const maxDuration = 300; 

const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || "",
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

/**
 * Dispatches a binary payload to the Cloudflare R2 bucket.
 * 
 * @param id Unique signal identifier.
 * @param base64Data Base64 encoded binary content.
 * @param contentType MIME type of the content.
 */
export async function uploadToR2(id: string, base64Data: string, contentType: string) {
  console.log(`[R2_GATEWAY] Initiating dispatch for signal: ${id} (${contentType})`);
  
  if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_ENDPOINT || !process.env.R2_BUCKET_NAME) {
    return { success: false, error: "Grid authorization coordinates missing." };
  }

  try {
    const base64Content = base64Data.includes('base64,') 
      ? base64Data.split('base64,')[1] 
      : base64Data;
    
    const buffer = Buffer.from(base64Content, 'base64');
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType || 'application/octet-stream',
      ContentDisposition: 'inline', // CRITICAL: Enables native streaming playback
      CacheControl: 'max-age=31536000', // 1 year durability
    });

    await r2Client.send(command);

    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `${process.env.R2_ENDPOINT}/${process.env.R2_BUCKET_NAME}/${objectKey}`;

    return { 
      success: true, 
      url: publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_GATEWAY_CRITICAL] Handshake failed:", e);
    return { 
      success: false, 
      error: e.message || "Transmission interrupted." 
    };
  }
}

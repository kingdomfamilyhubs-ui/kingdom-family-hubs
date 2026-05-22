
'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles the secure transmission of binary payloads to the Cloudflare grid.
 * Adheres to the S3-compatible protocol using modular SDK coordinates.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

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
    console.error("[R2_GATEWAY] Missing authorization coordinates in environment.");
    return { success: false, error: "Cloudflare grid not authorized." };
  }

  try {
    // 1. STRATEGIC BUFFER CONVERSION
    const base64Content = base64Data.includes('base64,') 
      ? base64Data.split('base64,')[1] 
      : base64Data;
    
    const buffer = Buffer.from(base64Content, 'base64');

    // 2. DISPATCH TO CLOUDFLARE GRID
    // Assets are stored under the 'media/' prefix for organized delivery
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
    });

    await r2Client.send(command);
    console.log("[R2_GATEWAY] Authorized and Transmitted.");

    // 3. CONSTRUCT PUBLIC AUTHORITATIVE COORDINATE
    // We prioritize the Public R2 URL for global delivery
    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `${process.env.R2_ENDPOINT}/${process.env.R2_BUCKET_NAME}/${objectKey}`;

    console.log(`[R2_GATEWAY] Signal archived at: ${publicUrl}`);

    return { 
      success: true, 
      url: publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_GATEWAY_CRITICAL] Transmission failed:", e);
    return { 
      success: false, 
      error: e.message || "Cloudflare grid transmission error." 
    };
  }
}

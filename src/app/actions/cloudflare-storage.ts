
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

export async function uploadToR2(id: string, base64Data: string, contentType: string) {
  console.log(`[R2_GATEWAY] Initiating dispatch for signal: ${id}`);
  
  if (!process.env.R2_ACCESS_KEY_ID || !process.env.R2_ENDPOINT) {
    console.error("[R2_GATEWAY] Missing authorization coordinates in environment.");
    return { success: false, error: "Cloudflare grid not authorized." };
  }

  try {
    // 1. STRATEGIC BUFFER CONVERSION
    // Slices the base64 prefix if present
    const base64Content = base64Data.includes('base64,') 
      ? base64Data.split('base64,')[1] 
      : base64Data;
    
    const buffer = Buffer.from(base64Content, 'base64');

    // 2. DISPATCH TO CLOUDFLARE GRID
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: `media/${id}`,
      Body: buffer,
      ContentType: contentType,
    });

    await r2Client.send(command);
    console.log("[R2_GATEWAY] Authorized and Transmitted.");

    // 3. CONSTRUCT PUBLIC COORDINATE
    // We prioritize R2_PUBLIC_URL if set, otherwise we construct a standard S3-style path
    // Note: Direct access to r2.cloudflarestorage.com requires signature, 
    // but the system will resolve via the Media Vault resolution layer.
    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/media/${id}`
      : `${process.env.R2_ENDPOINT}/${process.env.R2_BUCKET_NAME}/media/${id}`;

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

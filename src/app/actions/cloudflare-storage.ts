
'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles the secure generation of presigned upload coordinates and server-side relay.
 * UPDATED: Resolves build errors and implements proxy fallback for CORS-restricted browsers.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Internal timeout for large dispatches
const maxDuration = 300; 

let r2Client: S3Client | null = null;

function getR2Client() {
  if (r2Client) return r2Client;
  
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Grid authorization coordinates missing.");
  }

  r2Client = new S3Client({
    region: "auto",
    endpoint: endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
  
  return r2Client;
}

/**
 * Generates a presigned upload coordinate for direct-to-grid transmission.
 * Minimalist signing to avoid browser-side header mismatches.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  console.log(`[R2_GATEWAY] Authorizing direct transmission for signal: ${id}`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
    });

    // 1 Hour authorization window
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 3600 });

    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://${bucket}.r2.cloudflarestorage.com/${objectKey}`;

    return { 
      success: true, 
      uploadUrl,
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_GATEWAY_CRITICAL] Authorization failed:", e);
    return { 
      success: false, 
      error: e.message || "Authorization signal lost." 
    };
  }
}

/**
 * Server-Side Relay Action
 * Bypasses browser CORS restrictions by performing the upload from the server.
 * Limited by environment proxy boundaries (Vercel: 4.5MB).
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Relay dispatch initialized for: ${id}`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const objectKey = `media/${id}`;
    
    // Convert base64 to binary buffer for S3 SDK
    const buffer = Buffer.from(base64Data, 'base64');
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
      Body: buffer,
      ContentDisposition: 'inline',
      CacheControl: 'max-age=31536000',
    });

    await client.send(command);

    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://${bucket}.r2.cloudflarestorage.com/${objectKey}`;

    return { 
      success: true, 
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_RELAY_CRITICAL] Dispatch failed:", e);
    return { 
      success: false, 
      error: e.message || "Relay signal interrupted." 
    };
  }
}

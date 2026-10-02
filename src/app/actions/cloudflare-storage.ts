
'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * AUTHORITATIVE: Uses verified account coordinates for familyhubs-media.
 * HARDENED: Presigned URL Protocol for high-capacity binary dispatches.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    // TACTICAL ALERT: Access keys are mandatory for production grid connectivity.
    throw new Error("STORAGE_AUTH_MISSING: R2_ACCESS_KEY_ID or R2_SECRET_ACCESS_KEY not established in environment.");
  }

  return new S3Client({
    region: "auto",
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

/**
 * Generates a presigned upload coordinate for massive payloads.
 * Direct-to-Cloud bypassing the Next.js server limits.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  console.log(`[R2_GATEWAY] Generating production presigned link for: ${id}`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
    });

    // 1 Hour TTL for the presigned coordinate
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 3600 });

    // Build the public resolution URL using the custom R2 public domain
    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://pub-dadacedb73f34c978c4ea0c3729c2556.r2.dev/${objectKey}`;

    return { 
      success: true, 
      uploadUrl,
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_PRESIGNED_ERR] Production link generation failed:", e);
    return { success: false, error: e.message || "R2 Grid initialization failure." };
  }
}

/**
 * Server-Side Relay Action for small identity assets.
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Initializing production relay for signal: ${id}`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const objectKey = `media/${id}`;
    
    const buffer = Buffer.from(base64Data, 'base64');
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
      Body: buffer,
    });

    await client.send(command);

    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://pub-dadacedb73f34c978c4ea0c3729c2556.r2.dev/${objectKey}`;

    return { 
      success: true, 
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_RELAY_CRITICAL] Production dispatch failed:", e);
    return { 
      success: false, 
      error: e.message || "R2 Relay signal interrupted." 
    };
  }
}

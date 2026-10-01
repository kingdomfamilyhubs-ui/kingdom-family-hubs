'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * AUTHORITATIVE: Uses provided account coordinates for familyhubs-r2-token.
 * REMOVED: All simulation/mock data logic for professional deployment.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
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
 * Server-Side Relay Action for Direct-to-R2 Transmission.
 * Useful for small identity assets or background syncs.
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Initializing relay for signal: ${id} (Bucket: familyhubs-r2-token)`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-r2-token";
    const accountId = process.env.R2_ACCOUNT_ID || "3cee1930f216c404d993568b2e6a6b5c";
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
      : `https://${bucket}.${accountId}.r2.cloudflarestorage.com/${objectKey}`;

    return { 
      success: true, 
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_RELAY_CRITICAL] Dispatch failed:", e);
    return { 
      success: false, 
      error: e.message || "R2 Relay signal interrupted." 
    };
  }
}

/**
 * Generates a presigned upload coordinate for massive payloads.
 * Direct-to-Cloud bypassing the Next.js server limits.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-r2-token";
    const accountId = process.env.R2_ACCOUNT_ID || "3cee1930f216c404d993568b2e6a6b5c";
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 3600 });

    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://${bucket}.${accountId}.r2.cloudflarestorage.com/${objectKey}`;

    return { 
      success: true, 
      uploadUrl,
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_PRESIGNED_ERR]", e);
    return { success: false, error: e.message };
  }
}

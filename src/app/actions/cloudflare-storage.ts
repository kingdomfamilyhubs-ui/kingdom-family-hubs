'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * UPDATED: Added Pre-signed URL Protocol to support Vercel and large video dispatches.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// AUTHORITATIVE PRODUCTION COORDINATES
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || "d8e45f95907c065b84f910fc91e70736";
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || "a85f8366878d6d8e6d8c0be620d4b11eeefcc9f3a9b65fef59bfe43e38c8861b";
const R2_ENDPOINT = process.env.R2_ENDPOINT || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com";
const R2_BUCKET = process.env.R2_BUCKET_NAME || "familyhubs-media";
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || "https://pub-dadacedb73f34c978c4ea0c3729c2556.r2.dev";

function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
    maxAttempts: 3,
  });
}

/**
 * Generates an authorized upload coordinate for the client.
 * Bypasses Vercel and server-side payload limits.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  console.log(`[R2_GATEWAY] Authorizing direct sync for signal: ${id}`);
  
  try {
    const client = getR2Client();
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: objectKey,
      ContentType: contentType,
    });

    // Authorization valid for 1 hour
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 3600 });
    const publicUrl = `${R2_PUBLIC_URL}/${objectKey}`;

    return { 
      success: true, 
      uploadUrl,
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_AUTH_CRITICAL] Failed to generate coordinate:", e);
    return { 
      success: false, 
      error: e.message || "Failed to establish authorization signal." 
    };
  }
}

/**
 * Server-Side Relay Action (Fallback for legacy signals)
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  try {
    const client = getR2Client();
    const objectKey = `media/${id}`;
    const buffer = Buffer.from(base64Data, 'base64');
    
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: objectKey,
      ContentType: contentType,
      Body: buffer,
    });

    await client.send(command);
    const publicUrl = `${R2_PUBLIC_URL}/${objectKey}`;

    return { success: true, publicUrl };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}


'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * AUTHORITATIVE: Uses provided account coordinates from .env.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let r2Client: S3Client | null = null;

function getR2Client() {
  if (r2Client) return r2Client;
  
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    // If keys are missing during early prototype phase, we log a warning but the action will throw later
    console.warn("[R2_GATEWAY] Authorization coordinates missing. Signal blocked.");
  }

  r2Client = new S3Client({
    region: "auto",
    endpoint: endpoint || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com",
    credentials: {
      accessKeyId: accessKeyId || "PROTOTYPE_BYPASS",
      secretAccessKey: secretAccessKey || "PROTOTYPE_BYPASS",
    },
  });
  
  return r2Client;
}

/**
 * Server-Side Relay Action for Direct-to-R2 Transmission.
 * Converts base64 signal back to binary buffer for the S3 grid.
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Initializing relay for signal: ${id} (${contentType})`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const accountId = process.env.R2_ACCOUNT_ID || "3cee1930f216c404d993568b2e6a6b5c";
    const objectKey = `media/${id}`;
    
    // Convert base64 to binary buffer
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

    // If R2_PUBLIC_URL is provided (Custom Domain), we use it.
    // Otherwise, we construct the S3-compatible public URL for the R2 bucket.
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
      error: e.message || "R2 Relay signal interrupted. Ensure R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY are set in .env." 
    };
  }
}

/**
 * Generates a presigned upload coordinate for massive payloads.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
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
    return { success: false, error: e.message };
  }
}

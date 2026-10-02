
'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * RELAY PROTOCOL: Relays binary data from server to R2 to bypass client CORS issues.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

function getR2Client() {
  // Use provided coordinates from environment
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
 * Server-Side Relay Action for binary assets.
 * Relays through the server to bypass browser CORS policies.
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

    // Build the public resolution URL using the authoritative R2 public domain
    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `https://pub-dadacedb73f34c978c4ea0c3729c2556.r2.dev/${objectKey}`;

    return { 
      success: true, 
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_RELAY_CRITICAL] Production dispatch failed:", e);
    
    // Check for specific authentication errors to give better guidance
    let errorMessage = e.message || "R2 Relay signal interrupted.";
    
    // AWS/S3 Error names often used by Cloudflare R2
    if (e.name === 'SignatureDoesNotMatch' || e.name === 'InvalidAccessKeyId' || e.name === 'InvalidSecretKey') {
      errorMessage = "R2_AUTH_FAILED: The coordinates provided are invalid. Ensure you are using the 'Access Key ID' and 'Secret Access Key' generated via Cloudflare Dashboard > R2 > Manage R2 API Tokens. (Do NOT use your Account ID or Endpoint URL for these two specific fields).";
    }

    return { 
      success: false, 
      error: errorMessage
    };
  }
}

/**
 * Deprecated: Presigned URL method causes CORS issues unless the user manually configures R2 CORS.
 * Replaced by uploadFileAction relay.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  return { success: false, error: "Relay Protocol active. Use uploadFileAction." };
}

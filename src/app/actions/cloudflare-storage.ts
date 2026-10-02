'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * RELAY PROTOCOL: Relays binary data from server to R2 to bypass client CORS issues.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    throw new Error("STORAGE_AUTH_MISSING: R2_ACCESS_KEY_ID or R2_SECRET_ACCESS_KEY not established in environment.");
  }

  // TACTICAL CHECK: Prevent common misconfiguration where user provides endpoint as key
  if (secretAccessKey.startsWith('http')) {
    throw new Error("R2_AUTH_MISCONFIGURED: Your Secret Access Key is incorrect. It appears to be an Endpoint URL. You must use the specific 'Secret Access Key' generated via Cloudflare Dashboard > R2 > Manage R2 API Tokens.");
  }

  if (accessKeyId.length < 20 && !accessKeyId.includes('-')) {
    throw new Error("R2_AUTH_MISCONFIGURED: Your Access Key ID is incorrect. It appears to be a short ID or Account ID. You must use the 32-character 'Access Key ID' from your Cloudflare R2 API Token.");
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
    
    let errorMessage = e.message || "R2 Relay signal interrupted.";
    
    // AWS/S3 Error names or status codes indicating auth failure
    if (
      e.name === 'SignatureDoesNotMatch' || 
      e.name === 'InvalidAccessKeyId' || 
      e.name === 'InvalidSecretKey' ||
      e.message?.includes('Unauthorized') ||
      e.$metadata?.httpStatusCode === 403 ||
      e.$metadata?.httpStatusCode === 401
    ) {
      errorMessage = "R2_AUTH_FAILED: Cloudflare grid rejected your credentials. You MUST use the specific 'Access Key ID' and 'Secret Access Key' generated in 'Manage R2 API Tokens' (not your Account ID or Endpoint URL). Please verify your environment variables.";
    }

    return { 
      success: false, 
      error: errorMessage
    };
  }
}

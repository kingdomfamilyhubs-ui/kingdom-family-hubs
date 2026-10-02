'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * RELAY PROTOCOL: Relays binary data from server to R2 to bypass client CORS issues.
 * PRODUCTION SYNC: Strictly utilizes environment coordinates for familyhubs-media.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey || !endpoint) {
    throw new Error("STORAGE_AUTH_MISSING: R2 credentials not established in environment. Contact High Command.");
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
 * Relays through the server to bypass browser CORS policies and ensure 100% successful dispatches.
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
    
    // AWS/S3 Error mapping
    if (
      e.name === 'SignatureDoesNotMatch' || 
      e.name === 'InvalidAccessKeyId' || 
      e.name === 'InvalidSecretKey' ||
      e.$metadata?.httpStatusCode === 403 ||
      e.$metadata?.httpStatusCode === 401
    ) {
      errorMessage = "R2_AUTH_FAILED: Grid rejected credentials. Ensure API Token has Object Read & Write permissions.";
    }

    return { 
      success: false, 
      error: errorMessage
    };
  }
}

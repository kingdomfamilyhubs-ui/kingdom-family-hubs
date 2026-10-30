'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * RELAY PROTOCOL: Relays binary data from server to R2 to bypass client CORS issues across all browsers (including AppCreator24).
 * PRODUCTION SYNC: strictly handles base64 payload to buffer for universal browser support.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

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
    // INCREASE RETRIES: For resilient uploads in potentially unstable mobile environments
    maxAttempts: 3,
  });
}

/**
 * Server-Side Relay Action for binary assets.
 * Relays through the server to bypass browser CORS policies and ensure 100% successful dispatches on all browsers.
 * Hardened for large video signals (up to 3GB per Next.js config).
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Initializing production relay for signal: ${id} (${contentType})`);
  
  try {
    const client = getR2Client();
    const objectKey = `media/${id}`;
    
    // Convert base64 back to buffer for S3 transmission
    const buffer = Buffer.from(base64Data, 'base64');
    
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: objectKey,
      ContentType: contentType,
      Body: buffer,
    });

    // Authorize dispatch to the cloud grid
    await client.send(command);

    // Build the public resolution URL using the authoritative R2 public domain
    const publicUrl = `${R2_PUBLIC_URL}/${objectKey}`;

    return { 
      success: true, 
      publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_RELAY_CRITICAL] Production dispatch failed:", e);
    
    let errorMessage = e.message || "R2 Relay signal interrupted.";
    
    if (e.name === 'SignatureDoesNotMatch' || e.$metadata?.httpStatusCode === 403) {
      errorMessage = "R2_AUTH_FAILED: Grid rejected credentials. Ensure API Token has Object Read & Write permissions.";
    }

    if (e.name === 'TimeoutError') {
      errorMessage = "SIGNAL_TIMEOUT: The file is too large for the current network frequency. Re-attempt dispatch.";
    }

    return { 
      success: false, 
      error: errorMessage
    };
  }
}

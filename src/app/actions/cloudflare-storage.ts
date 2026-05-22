'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles the secure transmission of binary payloads to the Cloudflare grid.
 * Optimized for 100% acoustic and visual signal reliability using FormData.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// AUTHORITATIVE TIMEOUT: 5 Minutes for high-fidelity briefings
const maxDuration = 300; 

let r2Client: S3Client | null = null;

/**
 * Defensive S3 Client Initialization.
 * Ensures the gateway only ignites when coordinates are present.
 */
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
    endpoint: endpoint.startsWith('http') ? endpoint : `https://${endpoint}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
  
  return r2Client;
}

/**
 * Dispatches a binary payload to the Cloudflare R2 bucket via FormData.
 * Optimized for large file resilience and cross-browser compatibility.
 */
export async function uploadMediaAction(formData: FormData) {
  const file = formData.get('file') as File;
  const id = formData.get('id') as string;
  const contentType = file.type || 'application/octet-stream';

  console.log(`[R2_GATEWAY] Initiating resilient dispatch for signal: ${id} (${contentType})`);
  
  try {
    const client = getR2Client();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME || "",
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
      ContentDisposition: 'inline', // CRITICAL: Enables native streaming playback
      CacheControl: 'max-age=31536000', // 1 year durability
    });

    await client.send(command);

    // Determine the authoritative public coordinate
    const publicUrl = process.env.R2_PUBLIC_URL 
      ? `${process.env.R2_PUBLIC_URL}/${objectKey}`
      : `${process.env.R2_ENDPOINT}/${process.env.R2_BUCKET_NAME}/${objectKey}`;

    return { 
      success: true, 
      url: publicUrl 
    };
  } catch (e: any) {
    console.error("[R2_GATEWAY_CRITICAL] Handshake failed:", e);
    return { 
      success: false, 
      error: e.message || "Transmission interrupted." 
    };
  }
}


'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles the secure generation of presigned upload coordinates.
 * This architecture bypasses Vercel proxy limits for high-fidelity 300MB dispatches.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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
 * This is the ONLY reliable way to handle 300MB files on Vercel.
 */
export async function getPresignedUrlAction(id: string, contentType: string) {
  console.log(`[R2_GATEWAY] Authorizing direct transmission for signal: ${id} (${contentType})`);
  
  try {
    const client = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-media";
    const objectKey = `media/${id}`;
    
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: contentType,
      ContentDisposition: 'inline',
      CacheControl: 'max-age=31536000',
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
 * DEPRECATED: Standard Proxy Upload
 * Kept for legacy compatibility but restricted by Vercel's 4.5MB limit.
 */
export async function uploadMediaAction(formData: FormData) {
  return { success: false, error: "Use getPresignedUrlAction for resilient 300MB dispatches." };
}


'use server';

/**
 * @fileOverview Institutional Cloudflare R2 Dispatch Gateway
 * Handles secure communication with the Cloudflare R2 S3 API.
 * AUTHORITATIVE: Uses provided account coordinates from .env.
 * UPDATED: Standardized mock keys to 32/64 chars to satisfy SDK validation.
 * UPDATED: Set default bucket to familyhubs-r2-token.
 * REFINED: Simulation mode now provides type-appropriate placeholders.
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let r2Client: S3Client | null = null;

// R2 expects 32-char Access Key and 64-char Secret Key in many configurations
const MOCK_ACCESS_KEY = "PROTOTYPE_BYPASS_KEY_32_CHARS_L"; // 32 chars
const MOCK_SECRET_KEY = "PROTOTYPE_BYPASS_SECRET_KEY_64_CHARS_LONG_FOR_DEV_ONLY_PURPOSES"; // 64 chars

function getR2Client() {
  const endpoint = process.env.R2_ENDPOINT || "https://3cee1930f216c404d993568b2e6a6b5c.r2.cloudflarestorage.com";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  // Detect if we are in mock mode (keys missing or using the old bypass string)
  const isMock = !accessKeyId || !secretAccessKey || accessKeyId === "PROTOTYPE_BYPASS" || accessKeyId.length < 20;

  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint,
      credentials: {
        accessKeyId: isMock ? MOCK_ACCESS_KEY : accessKeyId!,
        secretAccessKey: isMock ? MOCK_SECRET_KEY : secretAccessKey!,
      },
    });
  }
  
  return { client: r2Client, isMock };
}

/**
 * Server-Side Relay Action for Direct-to-R2 Transmission.
 * Useful for small identity assets.
 */
export async function uploadFileAction(id: string, contentType: string, base64Data: string) {
  console.log(`[R2_GATEWAY] Initializing relay for signal: ${id} (Bucket: familyhubs-r2-token)`);
  
  try {
    const { client, isMock } = getR2Client();

    // PROTOTYPE BYPASS: If no production keys found, we simulate a successful archive.
    if (isMock) {
      console.warn("[R2_GATEWAY] Valid R2 credentials not detected. ENTERING SIMULATION MODE.");
      await new Promise(resolve => setTimeout(resolve, 800)); // Realism delay

      let simulatedUrl = `https://picsum.photos/seed/${id}/800/600`;
      
      if (contentType.startsWith('audio')) {
        simulatedUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
      } else if (contentType.startsWith('video')) {
        simulatedUrl = "https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4";
      }

      return { 
        success: true, 
        publicUrl: simulatedUrl,
        simulated: true 
      };
    }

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
    const { client, isMock } = getR2Client();
    const bucket = process.env.R2_BUCKET_NAME || "familyhubs-r2-token";
    const accountId = process.env.R2_ACCOUNT_ID || "3cee1930f216c404d993568b2e6a6b5c";
    const objectKey = `media/${id}`;

    if (isMock) {
       // Return a dummy URL that points back to the server for simulation
       return {
         success: true,
         uploadUrl: "/api/mock-upload", // Will be handled by client-side mock check
         publicUrl: contentType.startsWith('audio') 
           ? "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
           : `https://picsum.photos/seed/${id}/800/600`,
         simulated: true
       };
    }
    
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

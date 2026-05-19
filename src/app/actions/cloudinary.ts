
'use server';

import { v2 as cloudinary } from 'cloudinary';

/**
 * @fileOverview Institutional Cloudinary Upload Action
 * Handles the secure transmission of binary assets to the global media grid.
 */

cloudinary.config({
  cloudinary_url: process.env.CLOUDINARY_URL
});

export async function uploadToCloudinary(base64Data: string, publicId: string) {
  console.log(`[CLOUDINARY_SYNC] Dispatching signal ${publicId} to global storage...`);
  
  try {
    const result = await cloudinary.uploader.upload(base64Data, {
      public_id: publicId,
      resource_type: 'auto', // Detects image, video, or audio automatically
      folder: 'kingdom_hub_assets',
      overwrite: true
    });

    return { 
      success: true, 
      url: result.secure_url,
      type: result.resource_type 
    };
  } catch (error: any) {
    console.error('[CLOUDINARY_ERROR]', error);
    return { 
      success: false, 
      error: error.message || 'Signal transmission failed.' 
    };
  }
}

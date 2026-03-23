import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      const res = await cloudinary.uploader.destroy(publicId);

      if (res.result !== 'ok' && res.result !== 'not found') {
        throw new Error(`Cloudinary delete failed: ${res.result}`);
      }
    } catch (error) {
      console.error('[Cloudinary] Delete image failed:', error);
    }
  }
}

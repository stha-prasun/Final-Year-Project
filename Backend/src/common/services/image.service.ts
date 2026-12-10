import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';

export interface CompressedImage {
  buffer: Buffer;
  mimetype: string;
  extension: string;
}

const SUPPORTED_FORMATS = new Set(['jpeg', 'png', 'webp']);

@Injectable()
export class ImageService {
  private readonly maxWidth: number;
  private readonly quality: number;

  constructor(config: ConfigService) {
    this.maxWidth = Number(config.get<string>('IMAGE_MAX_WIDTH') ?? 1920);
    this.quality = Number(config.get<string>('IMAGE_QUALITY') ?? 90);
  }

  async compress(buffer: Buffer): Promise<CompressedImage> {
    const image = sharp(buffer, { failOn: 'none' }).rotate();
    const { format, width } = await image.metadata();

    if (!format || !SUPPORTED_FORMATS.has(format)) {
      throw new BadRequestException('Unsupported image format');
    }

    if (this.maxWidth > 0 && (width ?? 0) > this.maxWidth) {
      image.resize({ width: this.maxWidth, withoutEnlargement: true });
    }

    switch (format) {
      case 'jpeg':
        image.jpeg({ quality: this.quality, mozjpeg: true });
        break;
      case 'png':
        image.png({ compressionLevel: 9, quality: this.quality });
        break;
      case 'webp':
        image.webp({ quality: this.quality });
        break;
    }

    return {
      buffer: await image.toBuffer(),
      mimetype: `image/${format}`,
      extension: format === 'jpeg' ? 'jpg' : format,
    };
  }
}

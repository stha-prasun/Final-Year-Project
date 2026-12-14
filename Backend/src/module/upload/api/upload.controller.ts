import {
  BadRequestException,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageService } from '../../../common/services/image.service.js';
import { StorageProvider } from '../../../common/storage/storage.interface.js';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../../auth/api/guards/jwt-auth.guard.js';
import {
  ALLOWED_IMAGE_TYPES,
  IMAGE_FIELD,
  MAX_IMAGE_SIZE_BYTES,
  UPLOAD_MESSAGES,
} from './constants/upload.constants.js';
import { ApiUploadImage } from './upload.swagger.js';

@Controller('uploads')
export class UploadController {
  constructor(
    private readonly storage: StorageProvider,
    private readonly imageService: ImageService,
  ) {}

  @ApiUploadImage()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor(IMAGE_FIELD, {
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
    }),
  )
  @Post('image')
  async uploadImage(
    @Req() request: AuthenticatedRequest,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(UPLOAD_MESSAGES.FILE_REQUIRED);
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(UPLOAD_MESSAGES.INVALID_TYPE);
    }

    const image = await this.imageService.compress(file.buffer);
    const stored = await this.storage.upload({
      buffer: image.buffer,
      filename: `${Date.now()}.${image.extension}`,
      mimetype: image.mimetype,
      ownerId: request.user.sub,
    });

    return {
      success: true,
      message: UPLOAD_MESSAGES.IMAGE_UPLOADED,
      url: stored.url,
      key: stored.key,
    };
  }
}

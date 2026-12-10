export const IMAGE_FIELD = 'file';

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const UPLOAD_MESSAGES = {
  IMAGE_UPLOADED: 'Image uploaded',
  FILE_REQUIRED: 'No file provided',
  INVALID_TYPE: 'Only JPEG, PNG, or WebP images are allowed',
} as const;

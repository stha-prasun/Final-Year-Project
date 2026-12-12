import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

export function ApiUploadImage() {
  return applyDecorators(
    ApiOperation({ summary: 'Upload and compress an image' }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: ['file'],
        properties: {
          file: { type: 'string', format: 'binary' },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Image uploaded.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Image uploaded' },
          url: {
            type: 'string',
            example: 'http://localhost:8000/uploads/2026/12/abc.jpg',
          },
          key: { type: 'string', example: '2026/12/abc.jpg' },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Missing or unsupported image.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

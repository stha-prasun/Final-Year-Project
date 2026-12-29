import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

const uploadBody = {
  schema: {
    type: 'object',
    required: ['file'],
    properties: {
      file: { type: 'string', format: 'binary' },
    },
  },
};

const countsSchema = {
  type: 'object',
  properties: {
    pages: { type: 'integer' },
    contentTypes: { type: 'integer' },
    contentEntries: { type: 'integer' },
    navbarItems: { type: 'integer' },
  },
};

export function ApiDownloadBackup() {
  return applyDecorators(
    ApiOperation({ summary: 'Download a JSON backup for the current user' }),
    ApiResponse({
      status: 200,
      description: 'Backup file download.',
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiBackupStatus() {
  return applyDecorators(
    ApiOperation({ summary: 'Get backup status and current data counts' }),
    ApiResponse({
      status: 200,
      description: 'Backup status.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          status: {
            type: 'object',
            properties: {
              lastBackupAt: {
                type: 'string',
                format: 'date-time',
                nullable: true,
              },
              counts: countsSchema,
            },
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiRestoreBackup() {
  return applyDecorators(
    ApiOperation({ summary: 'Replace all data with a backup file' }),
    ApiConsumes('multipart/form-data'),
    ApiBody(uploadBody),
    ApiResponse({
      status: 201,
      description: 'Backup restored.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Backup restored successfully',
          },
          restored: {
            type: 'object',
            properties: {
              ...countsSchema.properties,
              restoredAt: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid backup file.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

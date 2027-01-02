import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { SetDomainDto } from './dto/set-domain.dto.js';

const domainSchema = {
  type: 'object',
  nullable: true,
  properties: {
    hostname: { type: 'string', example: 'examplesite.local' },
    url: { type: 'string', example: 'http://examplesite.local' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

export function ApiGetDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'Get the current user domain' }),
    ApiResponse({
      status: 200,
      description: 'Connected domain or null.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          domain: domainSchema,
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiConnectDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'Connect or replace the current user domain' }),
    ApiBody({ type: SetDomainDto }),
    ApiResponse({
      status: 200,
      description: 'Domain connected.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Domain connected successfully',
          },
          domain: domainSchema,
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid domain hostname.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({
      status: 409,
      description: 'This domain is already connected to another site.',
    }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiDisconnectDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'Disconnect the current user domain' }),
    ApiResponse({
      status: 200,
      description: 'Domain disconnected.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Domain disconnected successfully',
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

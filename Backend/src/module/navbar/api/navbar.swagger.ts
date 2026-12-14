import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';

const childSchema = {
  type: 'object',
  required: ['label', 'url'],
  properties: {
    label: { type: 'string', example: 'Coffee' },
    url: { type: 'string', example: '/menu/coffee' },
  },
};

const itemSchema = {
  type: 'object',
  required: ['type', 'label', 'sortOrder'],
  properties: {
    type: { type: 'string', enum: ['link', 'drop', 'btn'] },
    label: { type: 'string', example: 'Home' },
    sortOrder: { type: 'integer', example: 0 },
    url: { type: 'string', example: '/' },
    kids: { type: 'array', items: childSchema },
  },
};

const navbarSchema = {
  type: 'object',
  required: ['brand', 'align', 'bg', 'fg', 'accent', 'items'],
  properties: {
    brand: { type: 'string', example: 'Tvashta' },
    logo: { type: 'string', example: '' },
    align: { type: 'string', enum: ['flex-start', 'center', 'flex-end'] },
    bg: { type: 'string', example: '#ffffff' },
    fg: { type: 'string', example: '#1F2B26' },
    accent: { type: 'string', example: '#FAC461' },
    items: { type: 'array', items: itemSchema },
  },
};

export function ApiGetPublicNavbar() {
  return applyDecorators(
    ApiOperation({ summary: 'Get a site owner’s public navbar' }),
    ApiQuery({
      name: 'ownerId',
      required: true,
      description: 'The user whose public site is being viewed.',
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiResponse({
      status: 200,
      description: 'Navbar configuration, or the default when none exists.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          navbar: navbarSchema,
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid or missing ownerId.' }),
  );
}

export function ApiGetNavbar() {
  return applyDecorators(
    ApiOperation({ summary: 'Get the authenticated user’s navbar' }),
    ApiResponse({
      status: 200,
      description: 'Current navbar configuration.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          navbar: navbarSchema,
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiUpdateNavbar() {
  return applyDecorators(
    ApiOperation({ summary: 'Replace the authenticated user’s navbar' }),
    ApiBody({ schema: navbarSchema }),
    ApiResponse({
      status: 200,
      description: 'Navbar updated.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Navbar updated' },
          navbar: navbarSchema,
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

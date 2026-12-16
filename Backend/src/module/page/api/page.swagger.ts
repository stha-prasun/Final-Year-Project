import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';

const elementSchema = {
  type: 'object',
  required: ['type', 'x', 'y', 'width', 'height'],
  properties: {
    id: { type: 'string', format: 'uuid' },
    type: {
      type: 'string',
      enum: ['heading', 'text', 'button', 'box', 'image', 'collection'],
    },
    text: { type: 'string' },
    x: { type: 'integer', example: 120 },
    y: { type: 'integer', example: 100 },
    width: { type: 'integer', example: 540 },
    height: { type: 'integer', example: 120 },
    mobileX: { type: 'integer', nullable: true, example: 37 },
    mobileY: { type: 'integer', nullable: true, example: 30 },
    mobileWidth: { type: 'integer', nullable: true, example: 165 },
    mobileHeight: { type: 'integer', nullable: true, example: 37 },
    backgroundColor: { type: 'string', nullable: true },
    textColor: { type: 'string', nullable: true },
    borderColor: { type: 'string', nullable: true },
    borderWidth: { type: 'integer', nullable: true },
    cornerRadius: { type: 'integer', nullable: true },
    src: { type: 'string', nullable: true },
    alt: { type: 'string', nullable: true },
    href: { type: 'string', nullable: true },
    contentTypeId: { type: 'string', format: 'uuid', nullable: true },
    layout: { type: 'string', enum: ['grid', 'list'], nullable: true },
    columns: { type: 'integer', enum: [2, 3], nullable: true },
    limit: { type: 'integer', enum: [3, 6], nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const pageSummarySchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    title: { type: 'string', example: 'About' },
    slug: { type: 'string', example: '/about' },
    description: { type: 'string' },
    metaTitle: { type: 'string' },
    metaDescription: { type: 'string' },
    status: { type: 'string', enum: ['draft', 'published'] },
    noindex: { type: 'boolean' },
    canvasWidth: { type: 'integer', example: 1280 },
    canvasHeight: { type: 'integer', example: 1100 },
    canvasBackground: { type: 'string', example: '#FFFFFF' },
    publishedAt: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const pageSchema = {
  ...pageSummarySchema,
  properties: {
    ...pageSummarySchema.properties,
    elements: { type: 'array', items: elementSchema },
  },
};

const createPageSchema = {
  type: 'object',
  required: ['title', 'slug'],
  properties: {
    title: { type: 'string', example: 'About' },
    slug: { type: 'string', example: '/about' },
    description: { type: 'string' },
    metaTitle: { type: 'string' },
    metaDescription: { type: 'string' },
    status: { type: 'string', enum: ['draft', 'published'] },
    noindex: { type: 'boolean' },
    canvasWidth: { type: 'integer', example: 1280 },
    canvasHeight: { type: 'integer', example: 1100 },
    canvasBackground: { type: 'string', example: '#FFFFFF' },
  },
};

const updatePageSchema = {
  type: 'object',
  properties: {
    ...createPageSchema.properties,
    elements: { type: 'array', items: elementSchema },
  },
};

const listResponse = (schema: object) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    pages: { type: 'array', items: schema },
  },
});

const pageResponse = (schema: object, message?: string) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    ...(message ? { message: { type: 'string', example: message } } : {}),
    page: schema,
  },
});

export function ApiListPages() {
  return applyDecorators(
    ApiOperation({ summary: 'List one owner’s published pages (public)' }),
    ApiQuery({
      name: 'ownerId',
      required: true,
      description: 'The user whose public site is being viewed.',
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiResponse({
      status: 200,
      description:
        'Published pages for the owner ordered by most recently updated.',
      schema: listResponse(pageSummarySchema),
    }),
    ApiResponse({ status: 400, description: 'Invalid or missing ownerId.' }),
  );
}

export function ApiGetPage() {
  return applyDecorators(
    ApiOperation({ summary: 'Get one published page with elements (public)' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Published page.',
      schema: pageResponse(pageSchema),
    }),
    ApiResponse({
      status: 404,
      description: 'Page not found or not published.',
    }),
  );
}

export function ApiListAdminPages() {
  return applyDecorators(
    ApiOperation({
      summary: 'List the authenticated user’s pages including drafts',
    }),
    ApiResponse({
      status: 200,
      description: 'The caller’s pages ordered by most recently updated.',
      schema: listResponse(pageSummarySchema),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiGetAdminPage() {
  return applyDecorators(
    ApiOperation({ summary: 'Get one of the authenticated user’s pages' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Page.',
      schema: pageResponse(pageSchema),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Page not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiCreatePage() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a page for the authenticated user' }),
    ApiBody({ schema: createPageSchema }),
    ApiResponse({
      status: 201,
      description: 'Page created.',
      schema: pageResponse(pageSchema, 'Page created'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiUpdatePage() {
  return applyDecorators(
    ApiOperation({
      summary:
        'Update one of the authenticated user’s pages and optionally replace all elements',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiBody({ schema: updatePageSchema }),
    ApiResponse({
      status: 200,
      description: 'Page updated.',
      schema: pageResponse(pageSchema, 'Page updated'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Page not found.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiDeletePage() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete one of the authenticated user’s pages and its elements',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Page deleted.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Page deleted' },
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Page not found.' }),
    ApiCookieAuth('access_token'),
  );
}

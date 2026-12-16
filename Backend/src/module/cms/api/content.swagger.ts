import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';

const fieldTypes = [
  'text',
  'textarea',
  'richtext',
  'number',
  'date',
  'boolean',
  'select',
  'email',
  'url',
  'image',
];

const fieldSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    label: { type: 'string', example: 'Heading' },
    slug: { type: 'string', example: 'heading' },
    type: { type: 'string', enum: fieldTypes },
    required: { type: 'boolean', example: true },
    options: {
      type: 'array',
      items: { type: 'string' },
      nullable: true,
    },
    sortOrder: { type: 'integer', example: 0 },
  },
};

const fieldInputSchema = {
  type: 'object',
  required: ['label', 'type', 'sortOrder'],
  properties: {
    slug: { type: 'string', example: 'heading' },
    label: { type: 'string', example: 'Heading' },
    type: { type: 'string', enum: fieldTypes },
    required: { type: 'boolean', example: false },
    options: { type: 'array', items: { type: 'string' } },
    sortOrder: { type: 'integer', example: 0 },
  },
};

const contentTypeSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', example: 'Blog posts' },
    slug: { type: 'string', example: 'blog-posts' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
    fields: { type: 'array', items: fieldSchema },
  },
};

const createContentTypeSchema = {
  type: 'object',
  required: ['name'],
  properties: {
    name: { type: 'string', example: 'Blog posts' },
    slug: { type: 'string', example: 'blog-posts' },
    fields: { type: 'array', items: fieldInputSchema },
  },
};

const updateContentTypeSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', example: 'Blog posts' },
    slug: { type: 'string', example: 'blog-posts' },
    fields: { type: 'array', items: fieldInputSchema },
  },
};

const entrySchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    contentTypeId: { type: 'string', format: 'uuid' },
    title: { type: 'string', example: 'Getting started' },
    slug: { type: 'string', example: 'getting-started' },
    status: { type: 'string', enum: ['draft', 'published'] },
    data: {
      type: 'object',
      additionalProperties: true,
      example: { heading: 'Hello world', price: 4.5 },
    },
    publishedAt: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const publicEntrySchema = {
  ...entrySchema,
  properties: {
    ...entrySchema.properties,
    fields: { type: 'array', items: fieldSchema },
  },
};

const createEntrySchema = {
  type: 'object',
  required: ['contentTypeId', 'title'],
  properties: {
    contentTypeId: { type: 'string', format: 'uuid' },
    title: { type: 'string', example: 'Getting started' },
    slug: { type: 'string', example: 'getting-started' },
    status: { type: 'string', enum: ['draft', 'published'] },
    data: {
      type: 'object',
      additionalProperties: true,
      example: { heading: 'Hello world' },
    },
  },
};

const updateEntrySchema = {
  type: 'object',
  properties: {
    title: { type: 'string', example: 'Getting started' },
    slug: { type: 'string', example: 'getting-started' },
    status: { type: 'string', enum: ['draft', 'published'] },
    data: {
      type: 'object',
      additionalProperties: true,
      example: { heading: 'Hello world' },
    },
  },
};

const typesResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    types: { type: 'array', items: contentTypeSchema },
  },
};

const typeResponse = (message?: string) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    ...(message ? { message: { type: 'string', example: message } } : {}),
    type: contentTypeSchema,
  },
});

const entriesResponse = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    entries: { type: 'array', items: entrySchema },
  },
};

const entryResponse = (schema: object, message?: string) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    ...(message ? { message: { type: 'string', example: message } } : {}),
    entry: schema,
  },
});

const deleteResponse = (message: string) => ({
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: message },
  },
});

export function ApiListContentTypes() {
  return applyDecorators(
    ApiOperation({
      summary: 'List the authenticated user’s content types with fields',
    }),
    ApiResponse({
      status: 200,
      description:
        'The caller’s content types ordered by most recently updated.',
      schema: typesResponse,
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiGetContentType() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get one of the authenticated user’s content types',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Content type with fields.',
      schema: typeResponse(),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content type not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiCreateContentType() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a content type with optional nested fields',
    }),
    ApiBody({ schema: createContentTypeSchema }),
    ApiResponse({
      status: 201,
      description: 'Content type created.',
      schema: typeResponse('Content type created'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiUpdateContentType() {
  return applyDecorators(
    ApiOperation({
      summary:
        'Update one of the authenticated user’s content types and optionally replace all fields',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiBody({ schema: updateContentTypeSchema }),
    ApiResponse({
      status: 200,
      description: 'Content type updated.',
      schema: typeResponse('Content type updated'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content type not found.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiDeleteContentType() {
  return applyDecorators(
    ApiOperation({
      summary:
        'Delete one of the authenticated user’s content types and its fields and entries',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Content type deleted.',
      schema: deleteResponse('Content type deleted'),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content type not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiListContentEntries() {
  return applyDecorators(
    ApiOperation({
      summary: 'List entries of one of the authenticated user’s content types',
    }),
    ApiQuery({
      name: 'typeId',
      required: true,
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiQuery({
      name: 'status',
      required: false,
      schema: { type: 'string', enum: ['draft', 'published'] },
    }),
    ApiResponse({
      status: 200,
      description: 'Entries ordered by most recently updated.',
      schema: entriesResponse,
    }),
    ApiResponse({ status: 400, description: 'Invalid query parameters.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content type not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiGetContentEntry() {
  return applyDecorators(
    ApiOperation({ summary: 'Get one of the authenticated user’s entries' }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Content entry.',
      schema: entryResponse(entrySchema),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content entry not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiCreateContentEntry() {
  return applyDecorators(
    ApiOperation({ summary: 'Create an entry for a content type' }),
    ApiBody({ schema: createEntrySchema }),
    ApiResponse({
      status: 201,
      description: 'Content entry created.',
      schema: entryResponse(entrySchema, 'Content entry created'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content type not found.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiUpdateContentEntry() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update one of the authenticated user’s content entries',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiBody({ schema: updateEntrySchema }),
    ApiResponse({
      status: 200,
      description: 'Content entry updated.',
      schema: entryResponse(entrySchema, 'Content entry updated'),
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content entry not found.' }),
    ApiResponse({ status: 409, description: 'Slug is already in use.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiDeleteContentEntry() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete one of the authenticated user’s content entries',
    }),
    ApiParam({ name: 'id', format: 'uuid' }),
    ApiResponse({
      status: 200,
      description: 'Content entry deleted.',
      schema: deleteResponse('Content entry deleted'),
    }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'Content entry not found.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiListPublicContentTypes() {
  return applyDecorators(
    ApiOperation({
      summary: 'List one owner’s content types with fields (public)',
    }),
    ApiQuery({
      name: 'ownerId',
      required: true,
      description: 'The user whose public site is being viewed.',
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiResponse({
      status: 200,
      description: 'Content types with fields.',
      schema: typesResponse,
    }),
    ApiResponse({ status: 400, description: 'Invalid or missing ownerId.' }),
  );
}

export function ApiListPublicContentEntries() {
  return applyDecorators(
    ApiOperation({
      summary: 'List one owner’s published entries of a content type (public)',
    }),
    ApiQuery({
      name: 'ownerId',
      required: true,
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiQuery({
      name: 'typeSlug',
      required: true,
      schema: { type: 'string', example: 'blog-posts' },
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
    }),
    ApiResponse({
      status: 200,
      description: 'Published entries ordered by most recently published.',
      schema: entriesResponse,
    }),
    ApiResponse({ status: 400, description: 'Invalid query parameters.' }),
  );
}

export function ApiGetPublicContentEntry() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get one published entry with its field definitions (public)',
    }),
    ApiParam({ name: 'typeSlug', example: 'blog-posts' }),
    ApiParam({ name: 'entrySlug', example: 'getting-started' }),
    ApiQuery({
      name: 'ownerId',
      required: true,
      schema: { type: 'string', format: 'uuid' },
    }),
    ApiResponse({
      status: 200,
      description: 'Published entry with field definitions.',
      schema: entryResponse(publicEntrySchema),
    }),
    ApiResponse({ status: 400, description: 'Invalid or missing ownerId.' }),
    ApiResponse({
      status: 404,
      description: 'Entry not found or not published.',
    }),
  );
}

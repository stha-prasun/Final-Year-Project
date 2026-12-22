export const CONTENT_REPOSITORY = Symbol('CONTENT_REPOSITORY');

export const CONTENT_MAX_NAME_LENGTH = 80;

export const CONTENT_MAX_SLUG_LENGTH = 100;

export const CONTENT_MAX_LABEL_LENGTH = 80;

export const CONTENT_MAX_TITLE_LENGTH = 200;

export const CONTENT_MAX_FIELDS = 50;

export const CONTENT_MAX_OPTIONS = 50;

export const CONTENT_MAX_OPTION_LENGTH = 100;

export const CONTENT_MAX_VALUE_LENGTH = 20000;

export const CONTENT_DEFAULT_PUBLIC_LIMIT = 50;

export const CONTENT_MAX_PUBLIC_LIMIT = 100;

export const CONTENT_EMAIL_PATTERN =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const CONTENT_URL_PATTERN = /^https?:\/\/[^\s]+$/i;

export const CONTENT_MESSAGES = {
  TYPE_CREATED: 'Content type created',
  TYPE_UPDATED: 'Content type updated',
  TYPE_DELETED: 'Content type deleted',
  TYPE_NOT_FOUND: 'Content type not found',
  TYPE_SLUG_TAKEN: 'Slug is already in use',
  ENTRY_CREATED: 'Content entry created',
  ENTRY_UPDATED: 'Content entry updated',
  ENTRY_DELETED: 'Content entry deleted',
  ENTRY_NOT_FOUND: 'Content entry not found',
  ENTRY_SLUG_TAKEN: 'Slug is already in use',
  FIELD_REQUIRED: 'is required',
  FIELD_INVALID: 'has an invalid value',
  SELECT_OPTIONS_REQUIRED: 'Select fields require at least one option',
} as const;

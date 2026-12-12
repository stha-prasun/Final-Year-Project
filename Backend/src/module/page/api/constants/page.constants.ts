export const PAGE_REPOSITORY = Symbol('PAGE_REPOSITORY');

export const PAGE_MAX_TITLE_LENGTH = 80;

export const PAGE_MAX_SLUG_LENGTH = 200;

export const PAGE_MAX_DESCRIPTION_LENGTH = 160;

export const PAGE_MAX_META_TITLE_LENGTH = 60;

export const PAGE_MAX_META_DESCRIPTION_LENGTH = 160;

export const PAGE_MAX_ELEMENTS = 200;

export const PAGE_MAX_ELEMENT_TEXT_LENGTH = 5000;

export const PAGE_MAX_URL_LENGTH = 2048;

export const PAGE_MAX_ALT_LENGTH = 200;

export const PAGE_MIN_CANVAS_WIDTH = 320;

export const PAGE_MAX_CANVAS_WIDTH = 3840;

export const PAGE_MIN_CANVAS_HEIGHT = 600;

export const PAGE_MAX_CANVAS_HEIGHT = 10000;

export const PAGE_MAX_BORDER_WIDTH = 24;

export const PAGE_MAX_CORNER_RADIUS = 200;

export const PAGE_HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const PAGE_ELEMENT_COLOR_PATTERN = /^(#[0-9a-fA-F]{6}|transparent)$/;

export const PAGE_SLUG_PATTERN = /^\/[a-z0-9-]*$/;

export const PAGE_DEFAULT_CANVAS_WIDTH = 1280;

export const PAGE_DEFAULT_CANVAS_HEIGHT = 1100;

export const PAGE_DEFAULT_CANVAS_BACKGROUND = '#FFFFFF';

export const PAGE_MESSAGES = {
  CREATED: 'Page created',
  UPDATED: 'Page updated',
  DELETED: 'Page deleted',
  NOT_FOUND: 'Page not found',
  SLUG_TAKEN: 'Slug is already in use',
} as const;

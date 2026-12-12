export const ACCESS_TOKEN_COOKIE = 'access_token';

export const ACCESS_TOKEN_TTL = '7d';

export const ACCESS_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export const AUTH_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  LOGIN_SUCCESS: 'Signed in successfully',
  UNAUTHORIZED: 'Authentication required',
} as const;

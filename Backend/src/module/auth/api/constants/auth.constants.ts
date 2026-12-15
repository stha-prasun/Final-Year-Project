export const ACCESS_TOKEN_COOKIE = 'access_token';

export const ACCESS_TOKEN_TTL = '7d';

export const ACCESS_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export const AUTH_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  LOGIN_SUCCESS: 'Signed in successfully',
  REGISTER_SUCCESS: 'Account created successfully',
  EMAIL_TAKEN: 'An account with this email already exists',
  UNAUTHORIZED: 'Authentication required',
  FORGOT_PASSWORD_SENT: 'If that email exists, a reset link has been sent',
  INVALID_RESET_TOKEN: 'Invalid or expired reset link',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully',
} as const;

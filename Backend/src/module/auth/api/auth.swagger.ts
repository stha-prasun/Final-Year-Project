import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'Log in with email and password' }),
    ApiBody({
      schema: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'admin@example.com',
          },
          password: {
            type: 'string',
            example: 'Admin@12345',
          },
        },
      },
    }),
    ApiResponse({
      status: 200,
      description: 'Login successful. Sets an httpOnly access_token cookie.',
      schema: {
        type: 'object',
        properties: {
          user: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              email: { type: 'string' },
              name: { type: 'string' },
              role: { type: 'string', example: 'ADMIN' },
            },
          },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 401, description: 'Invalid email or password.' }),
    ApiCookieAuth('access_token'),
  );
}

export function ApiForgotPassword() {
  return applyDecorators(
    ApiOperation({
      summary: 'Send a password reset link to the given email',
    }),
    ApiBody({
      schema: {
        type: 'object',
        required: ['email'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'admin@example.com',
          },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description:
        'Always returns success, even if no account exists for the email.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'If that email exists, a reset link has been sent',
          },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
  );
}

export function ApiResetPassword() {
  return applyDecorators(
    ApiOperation({
      summary: 'Reset password using a valid reset token',
    }),
    ApiBody({
      schema: {
        type: 'object',
        required: ['token', 'password'],
        properties: {
          token: {
            type: 'string',
            example: 'your-reset-token',
          },
          password: {
            type: 'string',
            example: 'NewAdmin@12345',
          },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Password reset successfully.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Password reset successfully',
          },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({
      status: 400,
      description: 'Invalid or expired reset link.',
    }),
  );
}

export function ApiRegister() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create an account with name, email and password',
    }),
    ApiBody({
      schema: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: {
            type: 'string',
            example: 'Jane Doe',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'jane@example.com',
          },
          password: {
            type: 'string',
            example: 'Admin@12345',
          },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Account created. No cookie is set.',
      schema: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Account created successfully',
          },
          registeredUser: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              email: { type: 'string' },
              name: { type: 'string' },
              role: { type: 'string', example: 'ADMIN' },
            },
          },
        },
      },
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload.' }),
    ApiResponse({ status: 409, description: 'Email already registered.' }),
  );
}

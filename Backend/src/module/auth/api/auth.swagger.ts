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

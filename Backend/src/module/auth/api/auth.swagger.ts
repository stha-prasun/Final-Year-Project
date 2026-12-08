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

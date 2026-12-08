import { ValidateBy, ValidationOptions } from 'class-validator';

const UNSAFE_PROTOCOL_PATTERN = /^\s*(javascript|data|vbscript):/i;

export function isSafeNavUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim() !== '' &&
    !UNSAFE_PROTOCOL_PATTERN.test(value)
  );
}

export function IsSafeNavUrl(options?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isSafeNavUrl',
      validator: {
        validate: isSafeNavUrl,
        defaultMessage: () => '$property must be a safe URL',
      },
    },
    options,
  );
}

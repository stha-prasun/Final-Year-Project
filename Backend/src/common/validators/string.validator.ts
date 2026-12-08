import { registerDecorator, ValidationOptions } from 'class-validator';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value);
}

export function hasMinLength(value: string, min: number): boolean {
  return value.length >= min;
}

export function IsNonEmptyString(
  options?: ValidationOptions,
): PropertyDecorator {
  return (target, propertyName) => {
    registerDecorator({
      name: 'isNonEmptyString',
      target: target.constructor,
      propertyName: propertyName as string,
      options,
      validator: {
        validate: (value: unknown) => isNonEmptyString(value),
        defaultMessage: () => `${String(propertyName)} should not be empty`,
      },
    });
  };
}

export function IsEmail(options?: ValidationOptions): PropertyDecorator {
  return (target, propertyName) => {
    registerDecorator({
      name: 'isEmail',
      target: target.constructor,
      propertyName: propertyName as string,
      options,
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && isEmail(value),
        defaultMessage: () =>
          `${String(propertyName)} must be a valid email address`,
      },
    });
  };
}

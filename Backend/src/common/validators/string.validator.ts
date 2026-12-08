import { ValidateBy, ValidationOptions } from 'class-validator';

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function IsNonEmptyString(
  options?: ValidationOptions,
): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isNonEmptyString',
      validator: {
        validate: isNonEmptyString,
        defaultMessage: () => '$property should not be empty',
      },
    },
    options,
  );
}

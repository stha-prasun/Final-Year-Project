import { Transform } from 'class-transformer';
import { IsEmail, Matches, MaxLength, MinLength } from 'class-validator';
import { normalizeEmail } from '../../../../common/normalizers/string.normalizer.js';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';

export class RegisterDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : ''))
  @IsNonEmptyString()
  @MaxLength(100)
  @Matches(/^[\p{L}\p{M}]+(?:[ '\-.][\p{L}\p{M}]+)*$/u, {
    message:
      'Name must contain only letters, spaces, hyphens, apostrophes, or periods',
  })
  name!: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeEmail(value) : '',
  )
  @IsEmail()
  email!: string;

  @IsNonEmptyString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}

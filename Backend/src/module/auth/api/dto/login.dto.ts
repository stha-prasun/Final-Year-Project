import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';
import { normalizeEmail } from '../../../../common/normalizers/string.normalizer.js';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';

export class LoginDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeEmail(value) : '',
  )
  @IsEmail()
  email!: string;

  @IsNonEmptyString()
  password!: string;
}

import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';
import { normalizeEmail } from '../../../../common/normalizers/string.normalizer.js';

export class ForgotPasswordDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeEmail(value) : '',
  )
  @IsEmail()
  email!: string;
}

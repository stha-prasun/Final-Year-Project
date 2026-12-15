import { Transform } from 'class-transformer';
import { MaxLength, MinLength } from 'class-validator';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';

export class ResetPasswordDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : ''))
  @IsNonEmptyString()
  token!: string;

  @IsNonEmptyString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}

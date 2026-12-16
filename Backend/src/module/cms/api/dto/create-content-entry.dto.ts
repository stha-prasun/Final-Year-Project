import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ContentEntryStatus } from '../../../../../generated/prisma/client.js';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import {
  CONTENT_MAX_SLUG_LENGTH,
  CONTENT_MAX_TITLE_LENGTH,
} from '../constants/content.constants.js';

export class CreateContentEntryDto {
  @IsUUID()
  contentTypeId!: string;

  @IsNonEmptyString()
  @MaxLength(CONTENT_MAX_TITLE_LENGTH)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(CONTENT_MAX_SLUG_LENGTH)
  slug?: string;

  @IsOptional()
  @IsEnum(ContentEntryStatus)
  status?: ContentEntryStatus;

  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;
}

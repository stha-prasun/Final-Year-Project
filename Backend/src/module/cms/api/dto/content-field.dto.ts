import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ContentFieldType } from '../../../../../generated/prisma/client.js';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import {
  CONTENT_MAX_LABEL_LENGTH,
  CONTENT_MAX_OPTION_LENGTH,
  CONTENT_MAX_OPTIONS,
  CONTENT_MAX_SLUG_LENGTH,
} from '../constants/content.constants.js';

export class ContentFieldDto {
  @IsOptional()
  @IsString()
  @MaxLength(CONTENT_MAX_SLUG_LENGTH)
  slug?: string;

  @IsNonEmptyString()
  @MaxLength(CONTENT_MAX_LABEL_LENGTH)
  label!: string;

  @IsEnum(ContentFieldType)
  type!: ContentFieldType;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTENT_MAX_OPTIONS)
  @IsString({ each: true })
  @MaxLength(CONTENT_MAX_OPTION_LENGTH, { each: true })
  options?: string[];

  @IsInt()
  @Min(0)
  sortOrder!: number;
}

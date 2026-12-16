import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import {
  CONTENT_MAX_FIELDS,
  CONTENT_MAX_NAME_LENGTH,
  CONTENT_MAX_SLUG_LENGTH,
} from '../constants/content.constants.js';
import { ContentFieldDto } from './content-field.dto.js';

export class CreateContentTypeDto {
  @IsNonEmptyString()
  @MaxLength(CONTENT_MAX_NAME_LENGTH)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(CONTENT_MAX_SLUG_LENGTH)
  slug?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CONTENT_MAX_FIELDS)
  @ValidateNested({ each: true })
  @Type(() => ContentFieldDto)
  fields?: ContentFieldDto[];
}

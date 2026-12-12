import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PageStatus } from '../../../../../generated/prisma/client.js';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import {
  PAGE_HEX_COLOR_PATTERN,
  PAGE_MAX_CANVAS_HEIGHT,
  PAGE_MAX_CANVAS_WIDTH,
  PAGE_MAX_DESCRIPTION_LENGTH,
  PAGE_MAX_META_DESCRIPTION_LENGTH,
  PAGE_MAX_META_TITLE_LENGTH,
  PAGE_MAX_SLUG_LENGTH,
  PAGE_MAX_TITLE_LENGTH,
  PAGE_MIN_CANVAS_HEIGHT,
  PAGE_MIN_CANVAS_WIDTH,
  PAGE_SLUG_PATTERN,
} from '../constants/page.constants.js';

export class CreatePageDto {
  @IsNonEmptyString()
  @MaxLength(PAGE_MAX_TITLE_LENGTH)
  title!: string;

  @Matches(PAGE_SLUG_PATTERN)
  @MaxLength(PAGE_MAX_SLUG_LENGTH)
  slug!: string;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_DESCRIPTION_LENGTH)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_META_TITLE_LENGTH)
  metaTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_META_DESCRIPTION_LENGTH)
  metaDescription?: string;

  @IsOptional()
  @IsEnum(PageStatus)
  status?: PageStatus;

  @IsOptional()
  @IsBoolean()
  noindex?: boolean;

  @IsOptional()
  @IsInt()
  @Min(PAGE_MIN_CANVAS_WIDTH)
  @Max(PAGE_MAX_CANVAS_WIDTH)
  canvasWidth?: number;

  @IsOptional()
  @IsInt()
  @Min(PAGE_MIN_CANVAS_HEIGHT)
  @Max(PAGE_MAX_CANVAS_HEIGHT)
  canvasHeight?: number;

  @IsOptional()
  @Matches(PAGE_HEX_COLOR_PATTERN)
  canvasBackground?: string;
}

import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PageElementType } from '../../../../../generated/prisma/client.js';
import { IsSafeNavUrl } from '../../../../common/validators/url.validator.js';
import {
  PAGE_ELEMENT_COLOR_PATTERN,
  PAGE_MAX_ALT_LENGTH,
  PAGE_MAX_BORDER_WIDTH,
  PAGE_MAX_CORNER_RADIUS,
  PAGE_MAX_ELEMENT_TEXT_LENGTH,
  PAGE_MAX_URL_LENGTH,
} from '../constants/page.constants.js';

export class PageElementDto {
  @IsEnum(PageElementType)
  type!: PageElementType;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_ELEMENT_TEXT_LENGTH)
  text?: string;

  @IsInt()
  @Min(0)
  x!: number;

  @IsInt()
  @Min(0)
  y!: number;

  @IsInt()
  @Min(1)
  width!: number;

  @IsInt()
  @Min(1)
  height!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  mobileX?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  mobileY?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  mobileWidth?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  mobileHeight?: number;

  @IsOptional()
  @Matches(PAGE_ELEMENT_COLOR_PATTERN)
  backgroundColor?: string | null;

  @IsOptional()
  @Matches(PAGE_ELEMENT_COLOR_PATTERN)
  textColor?: string | null;

  @IsOptional()
  @Matches(PAGE_ELEMENT_COLOR_PATTERN)
  borderColor?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PAGE_MAX_BORDER_WIDTH)
  borderWidth?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PAGE_MAX_CORNER_RADIUS)
  cornerRadius?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_URL_LENGTH)
  src?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(PAGE_MAX_ALT_LENGTH)
  alt?: string | null;

  @IsOptional()
  @IsSafeNavUrl()
  @MaxLength(PAGE_MAX_URL_LENGTH)
  href?: string | null;

  @IsOptional()
  @IsUUID()
  contentTypeId?: string | null;

  @IsOptional()
  @IsIn(['grid', 'list'])
  layout?: string | null;

  @IsOptional()
  @IsIn([2, 3])
  columns?: number | null;

  @IsOptional()
  @IsIn([3, 6])
  limit?: number | null;
}

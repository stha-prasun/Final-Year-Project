import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ContentEntryStatus } from '../../../../../generated/prisma/client.js';
import {
  CONTENT_DEFAULT_PUBLIC_LIMIT,
  CONTENT_MAX_PUBLIC_LIMIT,
  CONTENT_MAX_SLUG_LENGTH,
} from '../constants/content.constants.js';

export class AdminContentEntriesQueryDto {
  @IsUUID()
  typeId!: string;

  @IsOptional()
  @IsEnum(ContentEntryStatus)
  status?: ContentEntryStatus;
}

export class PublicContentTypesQueryDto {
  @IsUUID()
  ownerId!: string;
}

export class PublicContentEntriesQueryDto {
  @IsUUID()
  ownerId!: string;

  @IsString()
  @MaxLength(CONTENT_MAX_SLUG_LENGTH)
  typeSlug!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(CONTENT_MAX_PUBLIC_LIMIT)
  limit?: number = CONTENT_DEFAULT_PUBLIC_LIMIT;
}

export class PublicContentEntryQueryDto {
  @IsUUID()
  ownerId!: string;
}

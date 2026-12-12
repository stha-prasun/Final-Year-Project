import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import {
  HEX_COLOR_PATTERN,
  NAVBAR_ALIGNS,
  NAVBAR_MAX_BRAND_LENGTH,
  NAVBAR_MAX_ITEMS,
  NAVBAR_MAX_LOGO_LENGTH,
} from '../constants/navbar.constants.js';
import { NavbarItemDto } from './navbar-item.dto.js';

export class UpdateNavbarDto {
  @IsNonEmptyString()
  @MaxLength(NAVBAR_MAX_BRAND_LENGTH)
  brand!: string;

  @IsOptional()
  @IsString()
  @MaxLength(NAVBAR_MAX_LOGO_LENGTH)
  logo?: string;

  @IsIn([...NAVBAR_ALIGNS])
  align!: string;

  @Matches(HEX_COLOR_PATTERN)
  bg!: string;

  @Matches(HEX_COLOR_PATTERN)
  fg!: string;

  @Matches(HEX_COLOR_PATTERN)
  accent!: string;

  @IsArray()
  @ArrayMaxSize(NAVBAR_MAX_ITEMS)
  @ArrayUnique((item: NavbarItemDto) => item.sortOrder, {
    message: 'sortOrder values must be unique',
  })
  @ValidateNested({ each: true })
  @Type(() => NavbarItemDto)
  items!: NavbarItemDto[];
}

import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import { IsSafeNavUrl } from '../../../../common/validators/url.validator.js';
import {
  NAVBAR_ITEM_TYPES,
  NAVBAR_MAX_ITEM_CHILDREN,
  NAVBAR_MAX_LABEL_LENGTH,
  NAVBAR_MAX_URL_LENGTH,
} from '../constants/navbar.constants.js';
import type { NavbarItemType } from '../entities/navbar.entity.js';
import { NavbarItemChildDto } from './navbar-item-child.dto.js';

export class NavbarItemDto {
  @IsIn([...NAVBAR_ITEM_TYPES])
  type!: NavbarItemType;

  @IsNonEmptyString()
  @MaxLength(NAVBAR_MAX_LABEL_LENGTH)
  label!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;

  @ValidateIf((item: NavbarItemDto) => item.type !== 'drop')
  @IsSafeNavUrl()
  @MaxLength(NAVBAR_MAX_URL_LENGTH)
  url?: string;

  @ValidateIf((item: NavbarItemDto) => item.type === 'drop')
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(NAVBAR_MAX_ITEM_CHILDREN)
  @ValidateNested({ each: true })
  @Type(() => NavbarItemChildDto)
  kids?: NavbarItemChildDto[];
}

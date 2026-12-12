import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { PAGE_MAX_ELEMENTS } from '../constants/page.constants.js';
import { CreatePageDto } from './create-page.dto.js';
import { PageElementDto } from './page-element.dto.js';

export class UpdatePageDto extends PartialType(CreatePageDto) {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(PAGE_MAX_ELEMENTS)
  @ValidateNested({ each: true })
  @Type(() => PageElementDto)
  elements?: PageElementDto[];
}

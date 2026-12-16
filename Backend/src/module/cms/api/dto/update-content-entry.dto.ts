import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateContentEntryDto } from './create-content-entry.dto.js';

export class UpdateContentEntryDto extends PartialType(
  OmitType(CreateContentEntryDto, ['contentTypeId'] as const),
) {}

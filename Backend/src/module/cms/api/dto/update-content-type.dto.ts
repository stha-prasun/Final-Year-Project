import { PartialType } from '@nestjs/mapped-types';
import { CreateContentTypeDto } from './create-content-type.dto.js';

export class UpdateContentTypeDto extends PartialType(CreateContentTypeDto) {}

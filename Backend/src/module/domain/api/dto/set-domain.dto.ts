import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { DOMAIN_MAX_LENGTH } from '../constants/domain.constants.js';

export class SetDomainDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(DOMAIN_MAX_LENGTH)
  hostname!: string;
}

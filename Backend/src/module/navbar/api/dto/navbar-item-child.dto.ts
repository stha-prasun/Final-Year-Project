import { MaxLength } from 'class-validator';
import { IsNonEmptyString } from '../../../../common/validators/string.validator.js';
import { IsSafeNavUrl } from '../../../../common/validators/url.validator.js';
import {
  NAVBAR_MAX_LABEL_LENGTH,
  NAVBAR_MAX_URL_LENGTH,
} from '../constants/navbar.constants.js';

export class NavbarItemChildDto {
  @IsNonEmptyString()
  @MaxLength(NAVBAR_MAX_LABEL_LENGTH)
  label!: string;

  @IsSafeNavUrl()
  @MaxLength(NAVBAR_MAX_URL_LENGTH)
  url!: string;
}

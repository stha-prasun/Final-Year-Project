import { IsUUID } from 'class-validator';

export class PublicPageQueryDto {
  @IsUUID()
  ownerId!: string;
}

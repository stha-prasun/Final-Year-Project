import { IsUUID } from 'class-validator';

export class PublicNavbarQueryDto {
  @IsUUID()
  ownerId!: string;
}

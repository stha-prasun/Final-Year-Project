import type {
  ContentEntryStatus,
  ContentFieldType,
} from '../../../../../generated/prisma/client.js';

export class ContentFieldEntity {
  id!: string;
  label!: string;
  slug!: string;
  type!: ContentFieldType;
  required!: boolean;
  options!: string[] | null;
  sortOrder!: number;
}

export class ContentTypeEntity {
  id!: string;
  name!: string;
  slug!: string;
  createdAt!: Date;
  updatedAt!: Date;
  fields!: ContentFieldEntity[];
}

export class ContentEntryEntity {
  id!: string;
  contentTypeId!: string;
  title!: string;
  slug!: string;
  status!: ContentEntryStatus;
  data!: Record<string, unknown>;
  publishedAt!: Date | null;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PublicContentEntryEntity extends ContentEntryEntity {
  fields!: ContentFieldEntity[];
}

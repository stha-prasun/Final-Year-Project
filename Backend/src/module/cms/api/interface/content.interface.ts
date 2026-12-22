import type {
  ContentEntry,
  ContentEntryStatus as PrismaContentEntryStatus,
  ContentField,
  ContentFieldType as PrismaContentFieldType,
  ContentType,
} from '../../../../../generated/prisma/client.js';

export type ContentTypeRecord = ContentType & { fields: ContentField[] };

export type ContentEntryWithTypeRecord = ContentEntry & {
  contentType: ContentTypeRecord;
};

export interface ContentFieldWriteModel {
  label: string;
  slug: string;
  type: PrismaContentFieldType;
  required: boolean;
  options: string[] | null;
  sortOrder: number;
}

export interface ContentTypeCreateModel {
  name: string;
  slug: string;
  fields: ContentFieldWriteModel[];
}

export interface ContentTypeUpdateModel {
  name?: string;
  slug?: string;
  fields?: ContentFieldWriteModel[];
}

export interface ContentEntryCreateModel {
  contentTypeId: string;
  title: string;
  slug: string;
  status: PrismaContentEntryStatus;
  data: Record<string, unknown>;
  publishedAt: Date | null;
}

export interface ContentEntryUpdateModel {
  title?: string;
  slug?: string;
  status?: PrismaContentEntryStatus;
  data?: Record<string, unknown>;
  publishedAt?: Date | null;
}

export interface ContentRepositoryContract {
  findTypes(ownerId: string): Promise<ContentTypeRecord[]>;
  findTypeById(ownerId: string, id: string): Promise<ContentTypeRecord | null>;
  createType(
    ownerId: string,
    input: ContentTypeCreateModel,
  ): Promise<ContentTypeRecord>;
  updateType(
    ownerId: string,
    id: string,
    input: ContentTypeUpdateModel,
  ): Promise<ContentTypeRecord>;
  removeType(ownerId: string, id: string): Promise<void>;

  findEntries(
    ownerId: string,
    typeId: string,
    status?: PrismaContentEntryStatus,
  ): Promise<ContentEntry[]>;
  findEntryById(
    ownerId: string,
    id: string,
  ): Promise<ContentEntryWithTypeRecord | null>;
  createEntry(input: ContentEntryCreateModel): Promise<ContentEntry>;
  updateEntry(
    id: string,
    input: ContentEntryUpdateModel,
  ): Promise<ContentEntry>;
  removeEntry(ownerId: string, id: string): Promise<void>;

  findPublicTypes(ownerId: string): Promise<ContentTypeRecord[]>;
  findPublishedEntries(
    ownerId: string,
    typeSlug: string,
    limit: number,
  ): Promise<ContentEntry[]>;
  findPublishedEntry(
    ownerId: string,
    typeSlug: string,
    entrySlug: string,
  ): Promise<ContentEntryWithTypeRecord | null>;
}

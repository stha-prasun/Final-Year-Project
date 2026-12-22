import type {
  Page,
  PageElement,
  PageElementType as PrismaPageElementType,
  PageStatus as PrismaPageStatus,
} from '../../../../../generated/prisma/client.js';

export type PageSummaryRecord = Page;

export type PageRecord = Page & { elements: PageElement[] };

export interface PageElementWriteModel {
  type: PrismaPageElementType;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  mobileX: number | null;
  mobileY: number | null;
  mobileWidth: number | null;
  mobileHeight: number | null;
  backgroundColor: string | null;
  textColor: string | null;
  borderColor: string | null;
  borderWidth: number | null;
  cornerRadius: number | null;
  src: string | null;
  alt: string | null;
  href: string | null;
  contentTypeId: string | null;
  layout: string | null;
  columns: number | null;
  limit: number | null;
}

export interface PageCreateModel {
  title: string;
  slug: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  status: PrismaPageStatus;
  noindex: boolean;
  canvasWidth: number;
  canvasHeight: number;
  canvasBackground: string;
  publishedAt: Date | null;
}

export interface PageUpdateModel {
  title?: string;
  slug?: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  status?: PrismaPageStatus;
  noindex?: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
  canvasBackground?: string;
  publishedAt?: Date | null;
  elements?: PageElementWriteModel[];
}

export interface PageRepositoryContract {
  findPublishedByOwner(ownerId: string): Promise<PageSummaryRecord[]>;
  findPublishedById(id: string): Promise<PageRecord | null>;
  findAll(ownerId: string): Promise<PageSummaryRecord[]>;
  findById(ownerId: string, id: string): Promise<PageRecord | null>;
  create(ownerId: string, input: PageCreateModel): Promise<PageRecord>;
  update(
    ownerId: string,
    id: string,
    input: PageUpdateModel,
  ): Promise<PageRecord>;
  remove(ownerId: string, id: string): Promise<void>;
}

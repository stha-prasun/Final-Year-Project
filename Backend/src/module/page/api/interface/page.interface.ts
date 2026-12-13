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
  findPublishedAll(): Promise<PageSummaryRecord[]>;
  findPublishedById(id: string): Promise<PageRecord | null>;
  findAll(): Promise<PageSummaryRecord[]>;
  findById(id: string): Promise<PageRecord | null>;
  create(input: PageCreateModel): Promise<PageRecord>;
  update(id: string, input: PageUpdateModel): Promise<PageRecord>;
  remove(id: string): Promise<void>;
}

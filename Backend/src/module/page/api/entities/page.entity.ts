import type {
  PageElementType,
  PageStatus,
} from '../../../../../generated/prisma/client.js';

export class PageElementEntity {
  id!: string;
  type!: PageElementType;
  text!: string;
  x!: number;
  y!: number;
  width!: number;
  height!: number;
  mobileX!: number | null;
  mobileY!: number | null;
  mobileWidth!: number | null;
  mobileHeight!: number | null;
  backgroundColor!: string | null;
  textColor!: string | null;
  borderColor!: string | null;
  borderWidth!: number | null;
  cornerRadius!: number | null;
  src!: string | null;
  alt!: string | null;
  href!: string | null;
  contentTypeId!: string | null;
  layout!: string | null;
  columns!: number | null;
  limit!: number | null;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PageListItemEntity {
  id!: string;
  title!: string;
  slug!: string;
  description!: string;
  metaTitle!: string;
  metaDescription!: string;
  status!: PageStatus;
  noindex!: boolean;
  canvasWidth!: number;
  canvasHeight!: number;
  canvasBackground!: string;
  publishedAt!: Date | null;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PageEntity extends PageListItemEntity {
  elements!: PageElementEntity[];
}

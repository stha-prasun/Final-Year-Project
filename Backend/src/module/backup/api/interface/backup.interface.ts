import type {
  ContentEntry,
  ContentEntryStatus,
  ContentField,
  ContentFieldType,
  ContentType,
  Navbar,
  NavbarItem,
  NavbarItemChild,
  NavbarItemType,
  Page,
  PageElement,
  PageElementType,
  PageStatus,
  Prisma,
} from '../../../../../generated/prisma/client.js';

export type BackupPageRecord = Page & { elements: PageElement[] };

export type BackupContentTypeRecord = ContentType & {
  fields: ContentField[];
  entries: ContentEntry[];
};

export type BackupNavbarRecord = Navbar & {
  items: (NavbarItem & { children: NavbarItemChild[] })[];
};

export interface BackupExportData {
  pages: BackupPageRecord[];
  contentTypes: BackupContentTypeRecord[];
  navbar: BackupNavbarRecord | null;
}

export interface BackupPageElement {
  id: string;
  type: PageElementType;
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

export interface BackupPage {
  id: string;
  title: string;
  slug: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  status: PageStatus;
  noindex: boolean;
  canvasWidth: number;
  canvasHeight: number;
  canvasBackground: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  elements: BackupPageElement[];
}

export interface BackupContentField {
  id: string;
  label: string;
  slug: string;
  type: ContentFieldType;
  required: boolean;
  options: string[] | null;
  sortOrder: number;
}

export interface BackupContentEntry {
  id: string;
  title: string;
  slug: string;
  status: ContentEntryStatus;
  data: Prisma.InputJsonValue;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackupContentType {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  fields: BackupContentField[];
  entries: BackupContentEntry[];
}

export interface BackupContent {
  types: BackupContentType[];
}

export interface BackupNavbarItemChild {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
}

export interface BackupNavbarItem {
  id: string;
  type: NavbarItemType;
  label: string;
  url: string | null;
  sortOrder: number;
  children: BackupNavbarItemChild[];
}

export interface BackupNavbar {
  id: string;
  brand: string;
  logo: string;
  align: string;
  bg: string;
  fg: string;
  accent: string;
  createdAt: string;
  updatedAt: string;
  items: BackupNavbarItem[];
}

export interface BackupData {
  pages?: BackupPage[];
  content?: BackupContent;
  navbar?: BackupNavbar;
}

export interface BackupFile {
  exportedAt: string;
  data: BackupData;
}

export interface BackupElementCreateModel {
  id: string;
  type: PageElementType;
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

export interface BackupPageCreateModel {
  id: string;
  title: string;
  slug: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  status: PageStatus;
  noindex: boolean;
  canvasWidth: number;
  canvasHeight: number;
  canvasBackground: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  elements: BackupElementCreateModel[];
}

export interface BackupFieldCreateModel {
  id: string;
  label: string;
  slug: string;
  type: ContentFieldType;
  required: boolean;
  options: string[] | null;
  sortOrder: number;
}

export interface BackupEntryCreateModel {
  id: string;
  title: string;
  slug: string;
  status: ContentEntryStatus;
  data: Prisma.InputJsonValue;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BackupContentTypeCreateModel {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  fields: BackupFieldCreateModel[];
  entries: BackupEntryCreateModel[];
}

export interface BackupNavbarItemChildCreateModel {
  id: string;
  label: string;
  url: string;
  sortOrder: number;
}

export interface BackupNavbarItemCreateModel {
  id: string;
  type: NavbarItemType;
  label: string;
  url: string | null;
  sortOrder: number;
  children: BackupNavbarItemChildCreateModel[];
}

export interface BackupNavbarCreateModel {
  id: string;
  brand: string;
  logo: string;
  align: string;
  bg: string;
  fg: string;
  accent: string;
  createdAt: Date;
  updatedAt: Date;
  items: BackupNavbarItemCreateModel[];
}

export interface BackupRestoreInput {
  pages: BackupPageCreateModel[];
  contentTypes: BackupContentTypeCreateModel[];
  navbar?: BackupNavbarCreateModel;
}

export interface BackupRestoreCounts {
  pages: number;
  contentTypes: number;
  contentEntries: number;
  navbarItems: number;
}

export interface BackupCurrentCounts {
  pages: number;
  contentTypes: number;
  contentEntries: number;
  navbarItems: number;
}

export interface BackupStatus {
  lastBackupAt: Date | null;
  counts: BackupCurrentCounts;
}

export interface BackupRestoreSummary extends BackupRestoreCounts {
  restoredAt: Date;
}

export interface BackupRepositoryContract {
  findLastBackupAt(ownerId: string): Promise<Date | null>;
  countCurrent(ownerId: string): Promise<BackupCurrentCounts>;
  updateLastBackupAt(ownerId: string, lastBackupAt: Date): Promise<void>;
  findExportData(ownerId: string): Promise<BackupExportData>;
  restore(
    ownerId: string,
    input: BackupRestoreInput,
  ): Promise<BackupRestoreCounts>;
}

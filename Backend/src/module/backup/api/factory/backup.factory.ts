import { randomUUID } from 'node:crypto';
import type { Prisma } from '../../../../../generated/prisma/client.js';
import { DEFAULT_NAVBAR } from '../../../navbar/api/constants/navbar.constants.js';
import type {
  BackupContent,
  BackupContentEntry,
  BackupContentType,
  BackupContentTypeCreateModel,
  BackupContentTypeRecord,
  BackupExportData,
  BackupFile,
  BackupNavbar,
  BackupNavbarCreateModel,
  BackupNavbarRecord,
  BackupPage,
  BackupPageCreateModel,
  BackupPageElement,
  BackupPageRecord,
} from '../interface/backup.interface.js';

export class BackupFactory {
  static toBackup(records: BackupExportData, exportedAt: Date): BackupFile {
    return {
      exportedAt: exportedAt.toISOString(),
      data: {
        pages: records.pages.map((page) => BackupFactory.toBackupPage(page)),
        content: BackupFactory.toBackupContent(records.contentTypes),
        navbar: records.navbar
          ? BackupFactory.toBackupNavbar(records.navbar)
          : BackupFactory.defaultNavbar(exportedAt),
      },
    };
  }

  static toPageCreateModels(pages: BackupPage[]): BackupPageCreateModel[] {
    return pages.map((page) => ({
      id: page.id,
      title: page.title,
      slug: page.slug,
      description: page.description,
      metaTitle: page.metaTitle,
      metaDescription: page.metaDescription,
      status: page.status,
      noindex: page.noindex,
      canvasWidth: page.canvasWidth,
      canvasHeight: page.canvasHeight,
      canvasBackground: page.canvasBackground,
      publishedAt: page.publishedAt ? new Date(page.publishedAt) : null,
      createdAt: new Date(page.createdAt),
      updatedAt: new Date(page.updatedAt),
      elements: page.elements.map((element) => ({
        id: element.id,
        type: element.type,
        text: element.text ?? '',
        x: element.x,
        y: element.y,
        width: element.width,
        height: element.height,
        mobileX: element.mobileX ?? null,
        mobileY: element.mobileY ?? null,
        mobileWidth: element.mobileWidth ?? null,
        mobileHeight: element.mobileHeight ?? null,
        backgroundColor: element.backgroundColor ?? null,
        textColor: element.textColor ?? null,
        borderColor: element.borderColor ?? null,
        borderWidth: element.borderWidth ?? null,
        cornerRadius: element.cornerRadius ?? null,
        src: element.src ?? null,
        alt: element.alt ?? null,
        href: element.href ?? null,
        contentTypeId: element.contentTypeId,
        layout: element.layout ?? null,
        columns: element.columns ?? null,
        limit: element.limit ?? null,
      })),
    }));
  }

  static toContentTypeCreateModels(
    types: BackupContentType[],
  ): BackupContentTypeCreateModel[] {
    return types.map((type) => ({
      id: type.id,
      name: type.name,
      slug: type.slug,
      createdAt: new Date(type.createdAt),
      updatedAt: new Date(type.updatedAt),
      fields: type.fields.map((field) => ({
        id: field.id,
        label: field.label,
        slug: field.slug,
        type: field.type,
        required: field.required,
        options: field.options ?? null,
        sortOrder: field.sortOrder,
      })),
      entries: type.entries.map((entry) => ({
        id: entry.id,
        title: entry.title,
        slug: entry.slug,
        status: entry.status,
        data: entry.data,
        publishedAt: entry.publishedAt ? new Date(entry.publishedAt) : null,
        createdAt: new Date(entry.createdAt),
        updatedAt: new Date(entry.updatedAt),
      })),
    }));
  }

  static toNavbarCreateModel(navbar: BackupNavbar): BackupNavbarCreateModel {
    return {
      id: navbar.id,
      brand: navbar.brand,
      logo: navbar.logo,
      align: navbar.align,
      bg: navbar.bg,
      fg: navbar.fg,
      accent: navbar.accent,
      createdAt: new Date(navbar.createdAt),
      updatedAt: new Date(navbar.updatedAt),
      items: navbar.items.map((item) => ({
        id: item.id,
        type: item.type,
        label: item.label,
        url: item.type === 'drop' ? null : (item.url ?? ''),
        sortOrder: item.sortOrder,
        children: item.children.map((child) => ({
          id: child.id,
          label: child.label,
          url: child.url,
          sortOrder: child.sortOrder,
        })),
      })),
    };
  }

  private static toBackupPage(page: BackupPageRecord): BackupPage {
    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      description: page.description,
      metaTitle: page.metaTitle,
      metaDescription: page.metaDescription,
      status: page.status,
      noindex: page.noindex,
      canvasWidth: page.canvasWidth,
      canvasHeight: page.canvasHeight,
      canvasBackground: page.canvasBackground,
      publishedAt: page.publishedAt ? page.publishedAt.toISOString() : null,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
      elements: page.elements.map((element) =>
        BackupFactory.toBackupElement(element),
      ),
    };
  }

  private static toBackupElement(
    element: BackupPageRecord['elements'][number],
  ): BackupPageElement {
    return {
      id: element.id,
      type: element.type,
      text: element.text,
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      mobileX: element.mobileX,
      mobileY: element.mobileY,
      mobileWidth: element.mobileWidth,
      mobileHeight: element.mobileHeight,
      backgroundColor: element.backgroundColor,
      textColor: element.textColor,
      borderColor: element.borderColor,
      borderWidth: element.borderWidth,
      cornerRadius: element.cornerRadius,
      src: element.src,
      alt: element.alt,
      href: element.href,
      contentTypeId: element.contentTypeId,
      layout: element.layout,
      columns: element.columns,
      limit: element.limit,
    };
  }

  private static toBackupContent(
    types: BackupContentTypeRecord[],
  ): BackupContent {
    return {
      types: types.map((type) => ({
        id: type.id,
        name: type.name,
        slug: type.slug,
        createdAt: type.createdAt.toISOString(),
        updatedAt: type.updatedAt.toISOString(),
        fields: type.fields.map((field) => ({
          id: field.id,
          label: field.label,
          slug: field.slug,
          type: field.type,
          required: field.required,
          options: BackupFactory.readOptions(field.options),
          sortOrder: field.sortOrder,
        })),
        entries: type.entries.map((entry) =>
          BackupFactory.toBackupEntry(entry),
        ),
      })),
    };
  }

  private static toBackupEntry(
    entry: BackupContentEntryRecord,
  ): BackupContentEntry {
    return {
      id: entry.id,
      title: entry.title,
      slug: entry.slug,
      status: entry.status,
      data: BackupFactory.readData(entry.data),
      publishedAt: entry.publishedAt ? entry.publishedAt.toISOString() : null,
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
    };
  }

  private static toBackupNavbar(record: BackupNavbarRecord): BackupNavbar {
    return {
      id: record.id,
      brand: record.brand,
      logo: record.logo,
      align: record.align,
      bg: record.bg,
      fg: record.fg,
      accent: record.accent,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
      items: record.items.map((item) => ({
        id: item.id,
        type: item.type,
        label: item.label,
        url: item.type === 'drop' ? null : item.url,
        sortOrder: item.sortOrder,
        children: item.children.map((child) => ({
          id: child.id,
          label: child.label,
          url: child.url,
          sortOrder: child.sortOrder,
        })),
      })),
    };
  }

  private static defaultNavbar(exportedAt: Date): BackupNavbar {
    const timestamp = exportedAt.toISOString();

    return {
      id: randomUUID(),
      brand: DEFAULT_NAVBAR.brand,
      logo: DEFAULT_NAVBAR.logo,
      align: DEFAULT_NAVBAR.align,
      bg: DEFAULT_NAVBAR.bg,
      fg: DEFAULT_NAVBAR.fg,
      accent: DEFAULT_NAVBAR.accent,
      createdAt: timestamp,
      updatedAt: timestamp,
      items: DEFAULT_NAVBAR.items.map((item) => ({
        id: randomUUID(),
        type: item.type,
        label: item.label,
        url: item.type === 'drop' ? null : (item.url ?? ''),
        sortOrder: item.sortOrder,
        children: (item.kids ?? []).map((kid, index) => ({
          id: randomUUID(),
          label: kid.label,
          url: kid.url,
          sortOrder: index,
        })),
      })),
    };
  }

  private static readOptions(value: Prisma.JsonValue | null): string[] | null {
    if (!Array.isArray(value)) {
      return null;
    }

    return value.filter(
      (option): option is string => typeof option === 'string',
    );
  }

  private static readData(value: Prisma.JsonValue): Prisma.InputJsonValue {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      return value;
    }

    return {};
  }
}

type BackupContentEntryRecord = BackupContentTypeRecord['entries'][number];

import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type {
  BackupCurrentCounts,
  BackupExportData,
  BackupRepositoryContract,
  BackupRestoreCounts,
  BackupRestoreInput,
} from '../interface/backup.interface.js';

@Injectable()
export class BackupRepository implements BackupRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  async findLastBackupAt(ownerId: string): Promise<Date | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: ownerId },
      select: { lastBackupAt: true },
    });

    return user?.lastBackupAt ?? null;
  }

  async countCurrent(ownerId: string): Promise<BackupCurrentCounts> {
    const [pages, contentTypes, contentEntries, navbarItems] =
      await Promise.all([
        this.prisma.page.count({ where: { ownerId } }),
        this.prisma.contentType.count({ where: { ownerId } }),
        this.prisma.contentEntry.count({ where: { contentType: { ownerId } } }),
        this.prisma.navbarItem.count({ where: { navbar: { ownerId } } }),
      ]);

    return { pages, contentTypes, contentEntries, navbarItems };
  }

  async updateLastBackupAt(ownerId: string, lastBackupAt: Date): Promise<void> {
    await this.prisma.user.update({
      where: { id: ownerId },
      data: { lastBackupAt },
    });
  }

  async findExportData(ownerId: string): Promise<BackupExportData> {
    const pages = await this.prisma.page.findMany({
      where: { ownerId },
      orderBy: [{ createdAt: 'asc' }, { slug: 'asc' }],
      include: {
        elements: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
      },
    });

    const contentTypes = await this.prisma.contentType.findMany({
      where: { ownerId },
      orderBy: [{ createdAt: 'asc' }, { slug: 'asc' }],
      include: {
        fields: { orderBy: [{ sortOrder: 'asc' }, { slug: 'asc' }] },
        entries: { orderBy: [{ createdAt: 'asc' }, { slug: 'asc' }] },
      },
    });

    const navbar = await this.prisma.navbar.findUnique({
      where: { ownerId },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });

    return { pages, contentTypes, navbar };
  }

  async restore(
    ownerId: string,
    input: BackupRestoreInput,
  ): Promise<BackupRestoreCounts> {
    await this.prisma.navbar.deleteMany({ where: { ownerId } });
    await this.prisma.page.deleteMany({ where: { ownerId } });
    await this.prisma.contentType.deleteMany({ where: { ownerId } });

    await this.prisma.contentType.createMany({
      data: input.contentTypes.map((type) => ({
        id: type.id,
        name: type.name,
        slug: type.slug,
        createdAt: type.createdAt,
        updatedAt: type.updatedAt,
        ownerId,
      })),
    });

    await this.prisma.contentField.createMany({
      data: input.contentTypes.flatMap((type) =>
        type.fields.map((field) => ({
          ...field,
          contentTypeId: type.id,
          options: field.options ?? Prisma.DbNull,
        })),
      ),
    });

    await this.prisma.contentEntry.createMany({
      data: input.contentTypes.flatMap((type) =>
        type.entries.map((entry) => ({
          ...entry,
          contentTypeId: type.id,
        })),
      ),
    });

    await this.prisma.page.createMany({
      data: input.pages.map((page) => ({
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
        publishedAt: page.publishedAt,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
        ownerId,
      })),
    });

    await this.prisma.pageElement.createMany({
      data: input.pages.flatMap((page) =>
        page.elements.map((element) => ({
          ...element,
          pageId: page.id,
        })),
      ),
    });

    if (input.navbar) {
      const { items, ...navbar } = input.navbar;

      await this.prisma.navbar.create({
        data: { ...navbar, ownerId },
      });

      await this.prisma.navbarItem.createMany({
        data: items.map((item) => ({
          id: item.id,
          type: item.type,
          label: item.label,
          url: item.url,
          sortOrder: item.sortOrder,
          navbarId: navbar.id,
        })),
      });

      await this.prisma.navbarItemChild.createMany({
        data: items.flatMap((item) =>
          item.children.map((child) => ({
            ...child,
            itemId: item.id,
          })),
        ),
      });
    }

    return {
      pages: input.pages.length,
      contentTypes: input.contentTypes.length,
      contentEntries: input.contentTypes.reduce(
        (total, type) => total + type.entries.length,
        0,
      ),
      navbarItems: input.navbar ? input.navbar.items.length : 0,
    };
  }
}

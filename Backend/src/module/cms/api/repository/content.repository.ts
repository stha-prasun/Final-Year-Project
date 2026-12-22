import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ContentEntryStatus,
  Prisma,
  type ContentEntry,
} from '../../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CONTENT_MESSAGES } from '../constants/content.constants.js';
import type {
  ContentEntryCreateModel,
  ContentEntryUpdateModel,
  ContentEntryWithTypeRecord,
  ContentFieldWriteModel,
  ContentRepositoryContract,
  ContentTypeCreateModel,
  ContentTypeRecord,
  ContentTypeUpdateModel,
} from '../interface/content.interface.js';

@Injectable()
export class ContentRepository implements ContentRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  findTypes(ownerId: string): Promise<ContentTypeRecord[]> {
    return this.prisma.contentType.findMany({
      where: { ownerId },
      orderBy: { updatedAt: 'desc' },
      include: { fields: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  findTypeById(ownerId: string, id: string): Promise<ContentTypeRecord | null> {
    return this.prisma.contentType.findFirst({
      where: { id, ownerId },
      include: { fields: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async createType(
    ownerId: string,
    input: ContentTypeCreateModel,
  ): Promise<ContentTypeRecord> {
    try {
      return await this.prisma.contentType.create({
        data: {
          ownerId,
          name: input.name,
          slug: input.slug,
          fields: {
            create: input.fields.map((field) => this.toFieldCreateInput(field)),
          },
        },
        include: { fields: { orderBy: { sortOrder: 'asc' } } },
      });
    } catch (error) {
      this.rethrowSlugConflict(error, CONTENT_MESSAGES.TYPE_SLUG_TAKEN);
      throw error;
    }
  }

  async updateType(
    ownerId: string,
    id: string,
    input: ContentTypeUpdateModel,
  ): Promise<ContentTypeRecord> {
    const existing = await this.prisma.contentType.findFirst({
      where: { id, ownerId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }

    const data: Prisma.ContentTypeUpdateInput = {};

    if (input.name !== undefined) {
      data.name = input.name;
    }

    if (input.slug !== undefined) {
      data.slug = input.slug;
    }

    if (input.fields !== undefined) {
      data.fields = {
        deleteMany: {},
        create: input.fields.map((field) => this.toFieldCreateInput(field)),
      };
    }

    try {
      return await this.prisma.contentType.update({
        where: { id },
        data,
        include: { fields: { orderBy: { sortOrder: 'asc' } } },
      });
    } catch (error) {
      this.rethrowSlugConflict(error, CONTENT_MESSAGES.TYPE_SLUG_TAKEN);
      throw error;
    }
  }

  async removeType(ownerId: string, id: string): Promise<void> {
    const result = await this.prisma.contentType.deleteMany({
      where: { id, ownerId },
    });

    if (result.count === 0) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }
  }

  findEntries(
    ownerId: string,
    typeId: string,
    status?: ContentEntryStatus,
  ): Promise<ContentEntry[]> {
    return this.prisma.contentEntry.findMany({
      where: {
        contentTypeId: typeId,
        contentType: { ownerId },
        ...(status !== undefined ? { status } : {}),
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  findEntryById(
    ownerId: string,
    id: string,
  ): Promise<ContentEntryWithTypeRecord | null> {
    return this.prisma.contentEntry.findFirst({
      where: { id, contentType: { ownerId } },
      include: {
        contentType: {
          include: { fields: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async createEntry(input: ContentEntryCreateModel): Promise<ContentEntry> {
    try {
      return await this.prisma.contentEntry.create({
        data: {
          contentTypeId: input.contentTypeId,
          title: input.title,
          slug: input.slug,
          status: input.status,
          data: input.data as unknown as Prisma.InputJsonValue,
          publishedAt: input.publishedAt,
        },
      });
    } catch (error) {
      this.rethrowSlugConflict(error, CONTENT_MESSAGES.ENTRY_SLUG_TAKEN);
      throw error;
    }
  }

  async updateEntry(
    id: string,
    input: ContentEntryUpdateModel,
  ): Promise<ContentEntry> {
    const data: Prisma.ContentEntryUpdateInput = {};

    if (input.title !== undefined) {
      data.title = input.title;
    }

    if (input.slug !== undefined) {
      data.slug = input.slug;
    }

    if (input.status !== undefined) {
      data.status = input.status;
    }

    if (input.publishedAt !== undefined) {
      data.publishedAt = input.publishedAt;
    }

    if (input.data !== undefined) {
      data.data = input.data as unknown as Prisma.InputJsonValue;
    }

    try {
      return await this.prisma.contentEntry.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.rethrowSlugConflict(error, CONTENT_MESSAGES.ENTRY_SLUG_TAKEN);
      throw error;
    }
  }

  async removeEntry(ownerId: string, id: string): Promise<void> {
    const existing = await this.prisma.contentEntry.findFirst({
      where: { id, contentType: { ownerId } },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(CONTENT_MESSAGES.ENTRY_NOT_FOUND);
    }

    await this.prisma.contentEntry.delete({ where: { id } });
  }

  findPublicTypes(ownerId: string): Promise<ContentTypeRecord[]> {
    return this.findTypes(ownerId);
  }

  findPublishedEntries(
    ownerId: string,
    typeSlug: string,
    limit: number,
  ): Promise<ContentEntry[]> {
    return this.prisma.contentEntry.findMany({
      where: {
        status: ContentEntryStatus.published,
        contentType: { ownerId, slug: typeSlug },
      },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    });
  }

  findPublishedEntry(
    ownerId: string,
    typeSlug: string,
    entrySlug: string,
  ): Promise<ContentEntryWithTypeRecord | null> {
    return this.prisma.contentEntry.findFirst({
      where: {
        slug: entrySlug,
        status: ContentEntryStatus.published,
        contentType: { ownerId, slug: typeSlug },
      },
      include: {
        contentType: {
          include: { fields: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  private toFieldCreateInput(field: ContentFieldWriteModel) {
    return {
      label: field.label,
      slug: field.slug,
      type: field.type,
      required: field.required,
      options:
        field.options === null
          ? Prisma.DbNull
          : (field.options as Prisma.InputJsonValue),
      sortOrder: field.sortOrder,
    };
  }

  private rethrowSlugConflict(error: unknown, message: string): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(message);
    }
  }
}

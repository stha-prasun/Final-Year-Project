import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PageStatus, Prisma } from '../../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { PAGE_MESSAGES } from '../constants/page.constants.js';
import type {
  PageCreateModel,
  PageRecord,
  PageRepositoryContract,
  PageSummaryRecord,
  PageUpdateModel,
} from '../interface/page.interface.js';

@Injectable()
export class PageRepository implements PageRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  findPublishedByOwner(ownerId: string): Promise<PageSummaryRecord[]> {
    return this.prisma.page.findMany({
      where: { ownerId, status: PageStatus.published },
      orderBy: { updatedAt: 'desc' },
    });
  }

  findPublishedById(id: string): Promise<PageRecord | null> {
    return this.prisma.page.findFirst({
      where: { id, status: PageStatus.published },
      include: { elements: { orderBy: { createdAt: 'asc' } } },
    });
  }

  findAll(ownerId: string): Promise<PageSummaryRecord[]> {
    return this.prisma.page.findMany({
      where: { ownerId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  findById(ownerId: string, id: string): Promise<PageRecord | null> {
    return this.prisma.page.findFirst({
      where: { id, ownerId },
      include: { elements: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async create(ownerId: string, input: PageCreateModel): Promise<PageRecord> {
    try {
      return await this.prisma.page.create({
        data: { ...input, ownerId },
        include: { elements: { orderBy: { createdAt: 'asc' } } },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(PAGE_MESSAGES.SLUG_TAKEN);
      }

      throw error;
    }
  }

  async update(
    ownerId: string,
    id: string,
    input: PageUpdateModel,
  ): Promise<PageRecord> {
    const existing = await this.prisma.page.findFirst({
      where: { id, ownerId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }

    const elements =
      input.elements === undefined
        ? undefined
        : { deleteMany: {}, create: input.elements };

    try {
      return await this.prisma.page.update({
        where: { id },
        data: {
          title: input.title,
          slug: input.slug,
          description: input.description,
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          status: input.status,
          noindex: input.noindex,
          canvasWidth: input.canvasWidth,
          canvasHeight: input.canvasHeight,
          canvasBackground: input.canvasBackground,
          publishedAt: input.publishedAt,
          elements,
        },
        include: { elements: { orderBy: { createdAt: 'asc' } } },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(PAGE_MESSAGES.SLUG_TAKEN);
      }

      throw error;
    }
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const result = await this.prisma.page.deleteMany({
      where: { id, ownerId },
    });

    if (result.count === 0) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }
  }
}

import { ConflictException, Injectable } from '@nestjs/common';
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

  findPublishedAll(): Promise<PageSummaryRecord[]> {
    return this.prisma.page.findMany({
      where: { status: PageStatus.published },
      orderBy: { updatedAt: 'desc' },
    });
  }

  findPublishedById(id: string): Promise<PageRecord | null> {
    return this.prisma.page.findFirst({
      where: { id, status: PageStatus.published },
      include: { elements: { orderBy: { createdAt: 'asc' } } },
    });
  }

  findAll(): Promise<PageSummaryRecord[]> {
    return this.prisma.page.findMany({
      orderBy: { updatedAt: 'desc' },
    });
  }

  findById(id: string): Promise<PageRecord | null> {
    return this.prisma.page.findUnique({
      where: { id },
      include: { elements: { orderBy: { createdAt: 'asc' } } },
    });
  }

  async create(input: PageCreateModel): Promise<PageRecord> {
    try {
      return await this.prisma.page.create({
        data: input,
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

  async update(id: string, input: PageUpdateModel): Promise<PageRecord> {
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

  async remove(id: string): Promise<void> {
    await this.prisma.page.delete({ where: { id } });
  }
}

import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PAGE_MESSAGES, PAGE_REPOSITORY } from './constants/page.constants.js';
import type { CreatePageDto } from './dto/create-page.dto.js';
import type { UpdatePageDto } from './dto/update-page.dto.js';
import type { PageEntity, PageListItemEntity } from './entities/page.entity.js';
import { PageFactory } from './factory/page.factory.js';
import type { PageRepositoryContract } from './interface/page.interface.js';

@Injectable()
export class PageService {
  constructor(
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepositoryContract,
  ) {}

  async listPublished(ownerId: string): Promise<PageListItemEntity[]> {
    const pages = await this.pageRepository.findPublishedByOwner(ownerId);
    return pages.map((page) => PageFactory.toListItemEntity(page));
  }

  async getPublished(id: string): Promise<PageEntity> {
    const page = await this.pageRepository.findPublishedById(id);

    if (!page) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }

    return PageFactory.toEntity(page);
  }

  async listAll(ownerId: string): Promise<PageListItemEntity[]> {
    const pages = await this.pageRepository.findAll(ownerId);
    return pages.map((page) => PageFactory.toListItemEntity(page));
  }

  async getAny(ownerId: string, id: string): Promise<PageEntity> {
    const page = await this.pageRepository.findById(ownerId, id);

    if (!page) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }

    return PageFactory.toEntity(page);
  }

  async create(ownerId: string, dto: CreatePageDto): Promise<PageEntity> {
    const page = await this.pageRepository.create(
      ownerId,
      PageFactory.toCreateModel(dto),
    );
    return PageFactory.toEntity(page);
  }

  async update(
    ownerId: string,
    id: string,
    dto: UpdatePageDto,
  ): Promise<PageEntity> {
    const page = await this.pageRepository.update(
      ownerId,
      id,
      PageFactory.toUpdateModel(dto),
    );
    return PageFactory.toEntity(page);
  }

  async remove(ownerId: string, id: string): Promise<void> {
    await this.pageRepository.remove(ownerId, id);
  }
}

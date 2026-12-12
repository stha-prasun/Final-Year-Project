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

  async listPublished(): Promise<PageListItemEntity[]> {
    const pages = await this.pageRepository.findPublishedAll();
    return pages.map((page) => PageFactory.toListItemEntity(page));
  }

  async getPublished(id: string): Promise<PageEntity> {
    const page = await this.pageRepository.findPublishedById(id);

    if (!page) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }

    return PageFactory.toEntity(page);
  }

  async listAll(): Promise<PageListItemEntity[]> {
    const pages = await this.pageRepository.findAll();
    return pages.map((page) => PageFactory.toListItemEntity(page));
  }

  async getAny(id: string): Promise<PageEntity> {
    const page = await this.pageRepository.findById(id);

    if (!page) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }

    return PageFactory.toEntity(page);
  }

  async create(dto: CreatePageDto): Promise<PageEntity> {
    const page = await this.pageRepository.create(
      PageFactory.toCreateModel(dto),
    );
    return PageFactory.toEntity(page);
  }

  async update(id: string, dto: UpdatePageDto): Promise<PageEntity> {
    await this.ensureExists(id);
    const page = await this.pageRepository.update(
      id,
      PageFactory.toUpdateModel(dto),
    );
    return PageFactory.toEntity(page);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.pageRepository.remove(id);
  }

  private async ensureExists(id: string): Promise<void> {
    const page = await this.pageRepository.findById(id);

    if (!page) {
      throw new NotFoundException(PAGE_MESSAGES.NOT_FOUND);
    }
  }
}

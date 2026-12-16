import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ContentEntryStatus } from '../../../../generated/prisma/client.js';
import {
  CONTENT_DEFAULT_PUBLIC_LIMIT,
  CONTENT_MESSAGES,
  CONTENT_REPOSITORY,
} from './constants/content.constants.js';
import type { CreateContentEntryDto } from './dto/create-content-entry.dto.js';
import type { CreateContentTypeDto } from './dto/create-content-type.dto.js';
import type { UpdateContentEntryDto } from './dto/update-content-entry.dto.js';
import type { UpdateContentTypeDto } from './dto/update-content-type.dto.js';
import type {
  ContentEntryEntity,
  ContentTypeEntity,
  PublicContentEntryEntity,
} from './entities/content.entity.js';
import { ContentFactory } from './factory/content.factory.js';
import type { ContentRepositoryContract } from './interface/content.interface.js';

@Injectable()
export class ContentService {
  constructor(
    @Inject(CONTENT_REPOSITORY)
    private readonly contentRepository: ContentRepositoryContract,
  ) {}

  async listTypes(ownerId: string): Promise<ContentTypeEntity[]> {
    const types = await this.contentRepository.findTypes(ownerId);
    return types.map((type) => ContentFactory.toTypeEntity(type));
  }

  async getType(ownerId: string, id: string): Promise<ContentTypeEntity> {
    const type = await this.contentRepository.findTypeById(ownerId, id);

    if (!type) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }

    return ContentFactory.toTypeEntity(type);
  }

  async createType(
    ownerId: string,
    dto: CreateContentTypeDto,
  ): Promise<ContentTypeEntity> {
    const type = await this.contentRepository.createType(
      ownerId,
      ContentFactory.toTypeCreateModel(dto),
    );
    return ContentFactory.toTypeEntity(type);
  }

  async updateType(
    ownerId: string,
    id: string,
    dto: UpdateContentTypeDto,
  ): Promise<ContentTypeEntity> {
    const existing = await this.contentRepository.findTypeById(ownerId, id);

    if (!existing) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }

    const type = await this.contentRepository.updateType(
      ownerId,
      id,
      ContentFactory.toTypeUpdateModel(dto, existing.fields),
    );
    return ContentFactory.toTypeEntity(type);
  }

  async removeType(ownerId: string, id: string): Promise<void> {
    await this.contentRepository.removeType(ownerId, id);
  }

  async listEntries(
    ownerId: string,
    typeId: string,
    status?: ContentEntryStatus,
  ): Promise<ContentEntryEntity[]> {
    const type = await this.contentRepository.findTypeById(ownerId, typeId);

    if (!type) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }

    const entries = await this.contentRepository.findEntries(
      ownerId,
      typeId,
      status,
    );
    return entries.map((entry) => ContentFactory.toEntryEntity(entry));
  }

  async getEntry(ownerId: string, id: string): Promise<ContentEntryEntity> {
    const entry = await this.contentRepository.findEntryById(ownerId, id);

    if (!entry) {
      throw new NotFoundException(CONTENT_MESSAGES.ENTRY_NOT_FOUND);
    }

    return ContentFactory.toEntryEntity(entry);
  }

  async createEntry(
    ownerId: string,
    dto: CreateContentEntryDto,
  ): Promise<ContentEntryEntity> {
    const type = await this.contentRepository.findTypeById(
      ownerId,
      dto.contentTypeId,
    );

    if (!type) {
      throw new NotFoundException(CONTENT_MESSAGES.TYPE_NOT_FOUND);
    }

    const entry = await this.contentRepository.createEntry(
      ContentFactory.toEntryCreateModel(dto, type.fields),
    );
    return ContentFactory.toEntryEntity(entry);
  }

  async updateEntry(
    ownerId: string,
    id: string,
    dto: UpdateContentEntryDto,
  ): Promise<ContentEntryEntity> {
    const existing = await this.contentRepository.findEntryById(ownerId, id);

    if (!existing) {
      throw new NotFoundException(CONTENT_MESSAGES.ENTRY_NOT_FOUND);
    }

    const entry = await this.contentRepository.updateEntry(
      id,
      ContentFactory.toEntryUpdateModel(
        dto,
        existing,
        existing.contentType.fields,
      ),
    );
    return ContentFactory.toEntryEntity(entry);
  }

  async removeEntry(ownerId: string, id: string): Promise<void> {
    await this.contentRepository.removeEntry(ownerId, id);
  }

  async listPublicTypes(ownerId: string): Promise<ContentTypeEntity[]> {
    const types = await this.contentRepository.findPublicTypes(ownerId);
    return types.map((type) => ContentFactory.toTypeEntity(type));
  }

  async listPublicEntries(
    ownerId: string,
    typeSlug: string,
    limit: number = CONTENT_DEFAULT_PUBLIC_LIMIT,
  ): Promise<ContentEntryEntity[]> {
    const entries = await this.contentRepository.findPublishedEntries(
      ownerId,
      typeSlug,
      limit,
    );
    return entries.map((entry) => ContentFactory.toEntryEntity(entry));
  }

  async getPublicEntry(
    ownerId: string,
    typeSlug: string,
    entrySlug: string,
  ): Promise<PublicContentEntryEntity> {
    const entry = await this.contentRepository.findPublishedEntry(
      ownerId,
      typeSlug,
      entrySlug,
    );

    if (!entry) {
      throw new NotFoundException(CONTENT_MESSAGES.ENTRY_NOT_FOUND);
    }

    return ContentFactory.toPublicEntryEntity(entry);
  }
}

import { BadRequestException } from '@nestjs/common';
import {
  ContentEntryStatus,
  ContentFieldType,
  Prisma,
  type ContentEntry,
  type ContentField,
} from '../../../../../generated/prisma/client.js';
import { trim } from '../../../../common/normalizers/string.normalizer.js';
import {
  CONTENT_EMAIL_PATTERN,
  CONTENT_MAX_VALUE_LENGTH,
  CONTENT_MESSAGES,
  CONTENT_URL_PATTERN,
} from '../constants/content.constants.js';
import type { ContentFieldDto } from '../dto/content-field.dto.js';
import type { CreateContentEntryDto } from '../dto/create-content-entry.dto.js';
import type { CreateContentTypeDto } from '../dto/create-content-type.dto.js';
import type { UpdateContentEntryDto } from '../dto/update-content-entry.dto.js';
import type { UpdateContentTypeDto } from '../dto/update-content-type.dto.js';
import type {
  ContentEntryEntity,
  ContentFieldEntity,
  ContentTypeEntity,
  PublicContentEntryEntity,
} from '../entities/content.entity.js';
import type {
  ContentEntryCreateModel,
  ContentEntryUpdateModel,
  ContentEntryWithTypeRecord,
  ContentFieldWriteModel,
  ContentTypeCreateModel,
  ContentTypeRecord,
  ContentTypeUpdateModel,
} from '../interface/content.interface.js';

export class ContentFactory {
  static slugify(value: string): string {
    const slug = value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    return slug || 'item';
  }

  static toFieldEntity(field: ContentField): ContentFieldEntity {
    return {
      id: field.id,
      label: field.label,
      slug: field.slug,
      type: field.type,
      required: field.required,
      options: ContentFactory.readOptions(field),
      sortOrder: field.sortOrder,
    };
  }

  static toTypeEntity(record: ContentTypeRecord): ContentTypeEntity {
    return {
      id: record.id,
      name: record.name,
      slug: record.slug,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      fields: record.fields.map((field) => ContentFactory.toFieldEntity(field)),
    };
  }

  static toEntryEntity(record: ContentEntry): ContentEntryEntity {
    return {
      id: record.id,
      contentTypeId: record.contentTypeId,
      title: record.title,
      slug: record.slug,
      status: record.status,
      data: ContentFactory.readData(record.data),
      publishedAt: record.publishedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  static toPublicEntryEntity(
    record: ContentEntryWithTypeRecord,
  ): PublicContentEntryEntity {
    return {
      ...ContentFactory.toEntryEntity(record),
      fields: record.contentType.fields.map((field) =>
        ContentFactory.toFieldEntity(field),
      ),
    };
  }

  static toTypeCreateModel(dto: CreateContentTypeDto): ContentTypeCreateModel {
    const name = trim(dto.name);
    const slug =
      dto.slug !== undefined && dto.slug.trim() !== ''
        ? ContentFactory.slugify(dto.slug)
        : ContentFactory.slugify(name);

    return {
      name,
      slug,
      fields: ContentFactory.toFieldWriteModels(dto.fields ?? [], []),
    };
  }

  static toTypeUpdateModel(
    dto: UpdateContentTypeDto,
    existingFields: ContentField[],
  ): ContentTypeUpdateModel {
    const model: ContentTypeUpdateModel = {};

    if (dto.name !== undefined) {
      model.name = trim(dto.name);
    }

    if (dto.slug !== undefined && dto.slug.trim() !== '') {
      model.slug = ContentFactory.slugify(dto.slug);
    }

    if (dto.fields !== undefined) {
      model.fields = ContentFactory.toFieldWriteModels(
        dto.fields,
        existingFields,
      );
    }

    return model;
  }

  static toFieldWriteModels(
    fields: ContentFieldDto[],
    existingFields: ContentField[],
  ): ContentFieldWriteModel[] {
    const usedSlugs = new Set<string>();

    return fields.map((field) => {
      const label = trim(field.label);
      let baseSlug: string;

      if (field.slug !== undefined && field.slug.trim() !== '') {
        baseSlug = ContentFactory.slugify(field.slug);
      } else {
        const existing = existingFields.find((item) => item.label === label);
        baseSlug = existing ? existing.slug : ContentFactory.slugify(label);
      }

      const slug = ContentFactory.uniqueFieldSlug(baseSlug, usedSlugs);
      usedSlugs.add(slug);

      const options =
        field.type === ContentFieldType.select
          ? ContentFactory.normalizeOptions(field.options ?? [])
          : null;

      if (field.type === ContentFieldType.select && !options?.length) {
        throw new BadRequestException(
          `${label}: ${CONTENT_MESSAGES.SELECT_OPTIONS_REQUIRED}`,
        );
      }

      return {
        label,
        slug,
        type: field.type,
        required: field.required ?? false,
        options,
        sortOrder: field.sortOrder,
      };
    });
  }

  static toEntryCreateModel(
    dto: CreateContentEntryDto,
    fields: ContentField[],
  ): ContentEntryCreateModel {
    const title = trim(dto.title);
    const slug =
      dto.slug !== undefined && dto.slug.trim() !== ''
        ? ContentFactory.slugify(dto.slug)
        : ContentFactory.slugify(title);
    const status = dto.status ?? ContentEntryStatus.draft;
    const requireRequired = status === ContentEntryStatus.published;
    const data = ContentFactory.normalizeEntryData(
      fields,
      dto.data ?? {},
      requireRequired,
    );

    return {
      contentTypeId: dto.contentTypeId,
      title,
      slug,
      status,
      data,
      publishedAt: requireRequired ? new Date() : null,
    };
  }

  static toEntryUpdateModel(
    dto: UpdateContentEntryDto,
    entry: ContentEntry,
    fields: ContentField[],
  ): ContentEntryUpdateModel {
    const model: ContentEntryUpdateModel = {};
    const existingData = ContentFactory.readData(entry.data);
    const nextStatus = dto.status ?? entry.status;
    const requireRequired = nextStatus === ContentEntryStatus.published;

    if (dto.title !== undefined) {
      model.title = trim(dto.title);
    }

    if (dto.slug !== undefined && dto.slug.trim() !== '') {
      model.slug = ContentFactory.slugify(dto.slug);
    }

    if (dto.data !== undefined) {
      const merged = { ...existingData, ...dto.data };
      model.data = ContentFactory.normalizeEntryData(
        fields,
        merged,
        requireRequired,
      );
    } else if (
      nextStatus === ContentEntryStatus.published &&
      entry.status !== ContentEntryStatus.published
    ) {
      model.data = ContentFactory.normalizeEntryData(
        fields,
        existingData,
        true,
      );
    }

    if (dto.status !== undefined) {
      model.status = dto.status;

      if (dto.status === ContentEntryStatus.published) {
        model.publishedAt =
          entry.status === ContentEntryStatus.published
            ? (entry.publishedAt ?? new Date())
            : new Date();
      } else {
        model.publishedAt = null;
      }
    }

    return model;
  }

  static normalizeEntryData(
    fields: ContentField[],
    raw: Record<string, unknown>,
    requireRequired: boolean,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const field of fields) {
      const value = raw[field.slug];
      const isEmpty = value === undefined || value === null || value === '';

      if (isEmpty) {
        if (requireRequired && field.required) {
          throw new BadRequestException(
            `${field.label} ${CONTENT_MESSAGES.FIELD_REQUIRED}`,
          );
        }

        continue;
      }

      result[field.slug] = ContentFactory.normalizeValue(field, value);
    }

    return result;
  }

  private static normalizeValue(field: ContentField, value: unknown): unknown {
    switch (field.type) {
      case ContentFieldType.text:
      case ContentFieldType.textarea:
      case ContentFieldType.richtext:
        return ContentFactory.requireString(field, value);

      case ContentFieldType.email: {
        const email = ContentFactory.requireString(field, value);
        if (!CONTENT_EMAIL_PATTERN.test(email)) {
          throw ContentFactory.invalidField(field);
        }
        return email;
      }

      case ContentFieldType.url: {
        const url = ContentFactory.requireString(field, value);
        if (!CONTENT_URL_PATTERN.test(url)) {
          throw ContentFactory.invalidField(field);
        }
        return url;
      }

      case ContentFieldType.image:
        return ContentFactory.requireString(field, value);

      case ContentFieldType.number: {
        if (typeof value === 'number' && Number.isFinite(value)) {
          return value;
        }
        if (typeof value === 'string' && value.trim() !== '') {
          const parsed = Number(value.trim());
          if (Number.isFinite(parsed)) {
            return parsed;
          }
        }
        throw ContentFactory.invalidField(field);
      }

      case ContentFieldType.date: {
        if (value instanceof Date && !Number.isNaN(value.getTime())) {
          return value.toISOString();
        }
        if (
          typeof value === 'string' &&
          value.trim() !== '' &&
          !Number.isNaN(Date.parse(value))
        ) {
          return value.trim();
        }
        throw ContentFactory.invalidField(field);
      }

      case ContentFieldType.boolean: {
        if (typeof value === 'boolean') {
          return value;
        }
        throw ContentFactory.invalidField(field);
      }

      case ContentFieldType.select: {
        if (typeof value !== 'string') {
          throw ContentFactory.invalidField(field);
        }
        const option = value.trim();
        const options = ContentFactory.readOptions(field) ?? [];
        if (!options.includes(option)) {
          throw ContentFactory.invalidField(field);
        }
        return option;
      }

      default:
        throw ContentFactory.invalidField(field);
    }
  }

  private static requireString(field: ContentField, value: unknown): string {
    if (typeof value !== 'string') {
      throw ContentFactory.invalidField(field);
    }
    const trimmed = value.trim();
    if (trimmed === '' || trimmed.length > CONTENT_MAX_VALUE_LENGTH) {
      throw ContentFactory.invalidField(field);
    }
    return trimmed;
  }

  private static invalidField(field: ContentField): BadRequestException {
    return new BadRequestException(
      `${field.label} ${CONTENT_MESSAGES.FIELD_INVALID}`,
    );
  }

  private static normalizeOptions(options: string[]): string[] {
    const result: string[] = [];

    for (const option of options) {
      const trimmed = option.trim();
      if (trimmed !== '' && !result.includes(trimmed)) {
        result.push(trimmed);
      }
    }

    return result;
  }

  private static uniqueFieldSlug(
    baseSlug: string,
    usedSlugs: Set<string>,
  ): string {
    if (!usedSlugs.has(baseSlug)) {
      return baseSlug;
    }

    let suffix = 2;
    while (usedSlugs.has(`${baseSlug}-${suffix}`)) {
      suffix += 1;
    }

    return `${baseSlug}-${suffix}`;
  }

  private static readOptions(field: ContentField): string[] | null {
    if (!Array.isArray(field.options)) {
      return null;
    }

    return field.options.filter(
      (option): option is string => typeof option === 'string',
    );
  }

  private static readData(value: Prisma.JsonValue): Record<string, unknown> {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      return { ...(value as Record<string, unknown>) };
    }

    return {};
  }
}

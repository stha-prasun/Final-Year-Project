import { PageStatus } from '../../../../../generated/prisma/client.js';
import { trim } from '../../../../common/normalizers/string.normalizer.js';
import {
  PAGE_DEFAULT_CANVAS_BACKGROUND,
  PAGE_DEFAULT_CANVAS_HEIGHT,
  PAGE_DEFAULT_CANVAS_WIDTH,
} from '../constants/page.constants.js';
import type { CreatePageDto } from '../dto/create-page.dto.js';
import type { PageElementDto } from '../dto/page-element.dto.js';
import type { UpdatePageDto } from '../dto/update-page.dto.js';
import type {
  PageElementEntity,
  PageEntity,
  PageListItemEntity,
} from '../entities/page.entity.js';
import type {
  PageCreateModel,
  PageElementWriteModel,
  PageRecord,
  PageSummaryRecord,
  PageUpdateModel,
} from '../interface/page.interface.js';

export class PageFactory {
  static toListItemEntity(record: PageSummaryRecord): PageListItemEntity {
    return {
      id: record.id,
      title: record.title,
      slug: record.slug,
      description: record.description,
      metaTitle: record.metaTitle,
      metaDescription: record.metaDescription,
      status: record.status,
      noindex: record.noindex,
      canvasWidth: record.canvasWidth,
      canvasHeight: record.canvasHeight,
      canvasBackground: record.canvasBackground,
      publishedAt: record.publishedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  static toEntity(record: PageRecord): PageEntity {
    return {
      ...PageFactory.toListItemEntity(record),
      elements: record.elements.map((element) =>
        PageFactory.toElementEntity(element),
      ),
    };
  }

  static toElementEntity(
    element: PageRecord['elements'][number],
  ): PageElementEntity {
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
      createdAt: element.createdAt,
      updatedAt: element.updatedAt,
    };
  }

  static toCreateModel(dto: CreatePageDto): PageCreateModel {
    return {
      title: trim(dto.title),
      slug: trim(dto.slug),
      description: trim(dto.description ?? ''),
      metaTitle: trim(dto.metaTitle ?? ''),
      metaDescription: trim(dto.metaDescription ?? ''),
      status: dto.status ?? PageStatus.draft,
      noindex: dto.noindex ?? false,
      canvasWidth: dto.canvasWidth ?? PAGE_DEFAULT_CANVAS_WIDTH,
      canvasHeight: dto.canvasHeight ?? PAGE_DEFAULT_CANVAS_HEIGHT,
      canvasBackground: dto.canvasBackground ?? PAGE_DEFAULT_CANVAS_BACKGROUND,
      publishedAt: dto.status === PageStatus.published ? new Date() : null,
    };
  }

  static toUpdateModel(dto: UpdatePageDto): PageUpdateModel {
    const model: PageUpdateModel = {};

    if (dto.title !== undefined) {
      model.title = trim(dto.title);
    }

    if (dto.slug !== undefined) {
      model.slug = trim(dto.slug);
    }

    if (dto.description !== undefined) {
      model.description = trim(dto.description);
    }

    if (dto.metaTitle !== undefined) {
      model.metaTitle = trim(dto.metaTitle);
    }

    if (dto.metaDescription !== undefined) {
      model.metaDescription = trim(dto.metaDescription);
    }

    if (dto.status !== undefined) {
      model.status = dto.status;
      model.publishedAt =
        dto.status === PageStatus.published ? new Date() : null;
    }

    if (dto.noindex !== undefined) {
      model.noindex = dto.noindex;
    }

    if (dto.canvasWidth !== undefined) {
      model.canvasWidth = dto.canvasWidth;
    }

    if (dto.canvasHeight !== undefined) {
      model.canvasHeight = dto.canvasHeight;
    }

    if (dto.canvasBackground !== undefined) {
      model.canvasBackground = dto.canvasBackground;
    }

    if (dto.elements !== undefined) {
      model.elements = dto.elements.map((element) =>
        PageFactory.toElementWriteModel(element),
      );
    }

    return model;
  }

  static toElementWriteModel(dto: PageElementDto): PageElementWriteModel {
    return {
      type: dto.type,
      text: trim(dto.text ?? ''),
      x: dto.x,
      y: dto.y,
      width: dto.width,
      height: dto.height,
      mobileX: dto.mobileX ?? null,
      mobileY: dto.mobileY ?? null,
      mobileWidth: dto.mobileWidth ?? null,
      mobileHeight: dto.mobileHeight ?? null,
      backgroundColor: dto.backgroundColor ?? null,
      textColor: dto.textColor ?? null,
      borderColor: dto.borderColor ?? null,
      borderWidth: dto.borderWidth ?? null,
      cornerRadius: dto.cornerRadius ?? null,
      src: dto.src ?? null,
      alt: dto.alt ?? null,
      href: dto.href ?? null,
      contentTypeId: dto.contentTypeId ?? null,
      layout: dto.layout ?? null,
      columns: dto.columns ?? null,
      limit: dto.limit ?? null,
    };
  }
}

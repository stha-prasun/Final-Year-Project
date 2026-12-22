import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../../auth/api/guards/jwt-auth.guard.js';
import { CONTENT_MESSAGES } from './constants/content.constants.js';
import { ContentService } from './content.service.js';
import {
  ApiCreateContentEntry,
  ApiCreateContentType,
  ApiDeleteContentEntry,
  ApiDeleteContentType,
  ApiGetContentEntry,
  ApiGetContentType,
  ApiGetPublicContentEntry,
  ApiListContentEntries,
  ApiListContentTypes,
  ApiListPublicContentEntries,
  ApiListPublicContentTypes,
  ApiUpdateContentEntry,
  ApiUpdateContentType,
} from './content.swagger.js';
import { CreateContentEntryDto } from './dto/create-content-entry.dto.js';
import { CreateContentTypeDto } from './dto/create-content-type.dto.js';
import {
  AdminContentEntriesQueryDto,
  PublicContentEntriesQueryDto,
  PublicContentEntryQueryDto,
  PublicContentTypesQueryDto,
} from './dto/public-content-query.dto.js';
import { UpdateContentEntryDto } from './dto/update-content-entry.dto.js';
import { UpdateContentTypeDto } from './dto/update-content-type.dto.js';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @ApiListContentTypes()
  @UseGuards(JwtAuthGuard)
  @Get('types/admin')
  async listTypes(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      types: await this.contentService.listTypes(request.user.sub),
    };
  }

  @ApiCreateContentType()
  @UseGuards(JwtAuthGuard)
  @Post('types/admin')
  async createType(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateContentTypeDto,
  ) {
    return {
      success: true,
      message: CONTENT_MESSAGES.TYPE_CREATED,
      type: await this.contentService.createType(request.user.sub, dto),
    };
  }

  @ApiGetContentType()
  @UseGuards(JwtAuthGuard)
  @Get('types/admin/:id')
  async getType(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return {
      success: true,
      type: await this.contentService.getType(request.user.sub, id),
    };
  }

  @ApiUpdateContentType()
  @UseGuards(JwtAuthGuard)
  @Patch('types/admin/:id')
  async updateType(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateContentTypeDto,
  ) {
    return {
      success: true,
      message: CONTENT_MESSAGES.TYPE_UPDATED,
      type: await this.contentService.updateType(request.user.sub, id, dto),
    };
  }

  @ApiDeleteContentType()
  @UseGuards(JwtAuthGuard)
  @Delete('types/admin/:id')
  async removeType(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    await this.contentService.removeType(request.user.sub, id);
    return {
      success: true,
      message: CONTENT_MESSAGES.TYPE_DELETED,
    };
  }

  @ApiListContentEntries()
  @UseGuards(JwtAuthGuard)
  @Get('entries/admin')
  async listEntries(
    @Req() request: AuthenticatedRequest,
    @Query() query: AdminContentEntriesQueryDto,
  ) {
    return {
      success: true,
      entries: await this.contentService.listEntries(
        request.user.sub,
        query.typeId,
        query.status,
      ),
    };
  }

  @ApiCreateContentEntry()
  @UseGuards(JwtAuthGuard)
  @Post('entries/admin')
  async createEntry(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateContentEntryDto,
  ) {
    return {
      success: true,
      message: CONTENT_MESSAGES.ENTRY_CREATED,
      entry: await this.contentService.createEntry(request.user.sub, dto),
    };
  }

  @ApiGetContentEntry()
  @UseGuards(JwtAuthGuard)
  @Get('entries/admin/:id')
  async getEntry(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return {
      success: true,
      entry: await this.contentService.getEntry(request.user.sub, id),
    };
  }

  @ApiUpdateContentEntry()
  @UseGuards(JwtAuthGuard)
  @Patch('entries/admin/:id')
  async updateEntry(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateContentEntryDto,
  ) {
    return {
      success: true,
      message: CONTENT_MESSAGES.ENTRY_UPDATED,
      entry: await this.contentService.updateEntry(request.user.sub, id, dto),
    };
  }

  @ApiDeleteContentEntry()
  @UseGuards(JwtAuthGuard)
  @Delete('entries/admin/:id')
  async removeEntry(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    await this.contentService.removeEntry(request.user.sub, id);
    return {
      success: true,
      message: CONTENT_MESSAGES.ENTRY_DELETED,
    };
  }

  @ApiListPublicContentTypes()
  @Get('types/public')
  async listPublicTypes(@Query() query: PublicContentTypesQueryDto) {
    return {
      success: true,
      types: await this.contentService.listPublicTypes(query.ownerId),
    };
  }

  @ApiListPublicContentEntries()
  @Get('entries/public')
  async listPublicEntries(@Query() query: PublicContentEntriesQueryDto) {
    return {
      success: true,
      entries: await this.contentService.listPublicEntries(
        query.ownerId,
        query.typeSlug,
        query.limit,
      ),
    };
  }

  @ApiGetPublicContentEntry()
  @Get('entries/public/:typeSlug/:entrySlug')
  async getPublicEntry(
    @Param('typeSlug') typeSlug: string,
    @Param('entrySlug') entrySlug: string,
    @Query() query: PublicContentEntryQueryDto,
  ) {
    return {
      success: true,
      entry: await this.contentService.getPublicEntry(
        query.ownerId,
        typeSlug,
        entrySlug,
      ),
    };
  }
}

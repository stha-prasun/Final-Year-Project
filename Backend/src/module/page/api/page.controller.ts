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
import { PAGE_MESSAGES } from './constants/page.constants.js';
import { CreatePageDto } from './dto/create-page.dto.js';
import { PublicPageQueryDto } from './dto/public-page-query.dto.js';
import { UpdatePageDto } from './dto/update-page.dto.js';
import { PageService } from './page.service.js';
import {
  ApiCreatePage,
  ApiDeletePage,
  ApiGetAdminPage,
  ApiGetPage,
  ApiListAdminPages,
  ApiListPages,
  ApiUpdatePage,
} from './page.swagger.js';

@Controller('pages')
export class PageController {
  constructor(private readonly pageService: PageService) {}

  @ApiListAdminPages()
  @UseGuards(JwtAuthGuard)
  @Get('admin')
  async listAll(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      pages: await this.pageService.listAll(request.user.sub),
    };
  }

  @ApiGetAdminPage()
  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  async getAny(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return {
      success: true,
      page: await this.pageService.getAny(request.user.sub, id),
    };
  }

  @ApiListPages()
  @Get('public')
  async listPublished(@Query() query: PublicPageQueryDto) {
    return {
      success: true,
      pages: await this.pageService.listPublished(query.ownerId),
    };
  }

  @ApiGetPage()
  @Get('public/:id')
  async getPublished(@Param('id') id: string) {
    return {
      success: true,
      page: await this.pageService.getPublished(id),
    };
  }

  @ApiCreatePage()
  @UseGuards(JwtAuthGuard)
  @Post('admin')
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreatePageDto,
  ) {
    return {
      success: true,
      message: PAGE_MESSAGES.CREATED,
      page: await this.pageService.create(request.user.sub, dto),
    };
  }

  @ApiUpdatePage()
  @UseGuards(JwtAuthGuard)
  @Patch('admin/:id')
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdatePageDto,
  ) {
    return {
      success: true,
      message: PAGE_MESSAGES.UPDATED,
      page: await this.pageService.update(request.user.sub, id, dto),
    };
  }

  @ApiDeletePage()
  @UseGuards(JwtAuthGuard)
  @Delete('admin/:id')
  async remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    await this.pageService.remove(request.user.sub, id);
    return {
      success: true,
      message: PAGE_MESSAGES.DELETED,
    };
  }
}

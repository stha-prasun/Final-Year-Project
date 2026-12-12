import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/api/guards/jwt-auth.guard.js';
import { PAGE_MESSAGES } from './constants/page.constants.js';
import { CreatePageDto } from './dto/create-page.dto.js';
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
  async listAll() {
    return {
      success: true,
      pages: await this.pageService.listAll(),
    };
  }

  @ApiGetAdminPage()
  @UseGuards(JwtAuthGuard)
  @Get('admin/:id')
  async getAny(@Param('id') id: string) {
    return {
      success: true,
      page: await this.pageService.getAny(id),
    };
  }

  @ApiListPages()
  @Get()
  async listPublished() {
    return {
      success: true,
      pages: await this.pageService.listPublished(),
    };
  }

  @ApiGetPage()
  @Get(':id')
  async getPublished(@Param('id') id: string) {
    return {
      success: true,
      page: await this.pageService.getPublished(id),
    };
  }

  @ApiCreatePage()
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreatePageDto) {
    return {
      success: true,
      message: PAGE_MESSAGES.CREATED,
      page: await this.pageService.create(dto),
    };
  }

  @ApiUpdatePage()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdatePageDto) {
    return {
      success: true,
      message: PAGE_MESSAGES.UPDATED,
      page: await this.pageService.update(id, dto),
    };
  }

  @ApiDeletePage()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.pageService.remove(id);
    return {
      success: true,
      message: PAGE_MESSAGES.DELETED,
    };
  }
}

import {
  Body,
  Controller,
  Get,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../../auth/api/guards/jwt-auth.guard.js';
import { NAVBAR_MESSAGES } from './constants/navbar.constants.js';
import { PublicNavbarQueryDto } from './dto/public-navbar-query.dto.js';
import { UpdateNavbarDto } from './dto/update-navbar.dto.js';
import { NavbarService } from './navbar.service.js';
import {
  ApiGetNavbar,
  ApiGetPublicNavbar,
  ApiUpdateNavbar,
} from './navbar.swagger.js';

@Controller('navbar')
export class NavbarController {
  constructor(private readonly navbarService: NavbarService) {}

  @ApiGetPublicNavbar()
  @Get('public')
  async getPublic(@Query() query: PublicNavbarQueryDto) {
    return {
      success: true,
      navbar: await this.navbarService.get(query.ownerId),
    };
  }

  @ApiGetNavbar()
  @UseGuards(JwtAuthGuard)
  @Get()
  async get(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      navbar: await this.navbarService.get(request.user.sub),
    };
  }

  @ApiUpdateNavbar()
  @UseGuards(JwtAuthGuard)
  @Put()
  async update(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateNavbarDto,
  ) {
    return {
      success: true,
      message: NAVBAR_MESSAGES.UPDATED,
      navbar: await this.navbarService.update(request.user.sub, dto),
    };
  }
}

import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/api/guards/jwt-auth.guard.js';
import { NAVBAR_MESSAGES } from './constants/navbar.constants.js';
import { UpdateNavbarDto } from './dto/update-navbar.dto.js';
import { NavbarService } from './navbar.service.js';
import { ApiGetNavbar, ApiUpdateNavbar } from './navbar.swagger.js';

@Controller('navbar')
export class NavbarController {
  constructor(private readonly navbarService: NavbarService) {}

  @ApiGetNavbar()
  @Get()
  async get() {
    return {
      success: true,
      navbar: await this.navbarService.get(),
    };
  }

  @ApiUpdateNavbar()
  @UseGuards(JwtAuthGuard)
  @Put()
  async update(@Body() dto: UpdateNavbarDto) {
    return {
      success: true,
      message: NAVBAR_MESSAGES.UPDATED,
      navbar: await this.navbarService.update(dto),
    };
  }
}

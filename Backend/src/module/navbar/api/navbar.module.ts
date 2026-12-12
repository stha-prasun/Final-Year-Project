import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/api/auth.module.js';
import { NAVBAR_REPOSITORY } from './constants/navbar.constants.js';
import { NavbarController } from './navbar.controller.js';
import { NavbarService } from './navbar.service.js';
import { NavbarRepository } from './repository/navbar.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [NavbarController],
  providers: [
    NavbarService,
    {
      provide: NAVBAR_REPOSITORY,
      useClass: NavbarRepository,
    },
  ],
})
export class NavbarModule {}

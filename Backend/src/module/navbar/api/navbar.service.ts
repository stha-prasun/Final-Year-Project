import { Inject, Injectable } from '@nestjs/common';
import { NAVBAR_REPOSITORY } from './constants/navbar.constants.js';
import type { UpdateNavbarDto } from './dto/update-navbar.dto.js';
import type { NavbarEntity } from './entities/navbar.entity.js';
import { NavbarFactory } from './factory/navbar.factory.js';
import type { NavbarRepositoryContract } from './interface/navbar.interface.js';

@Injectable()
export class NavbarService {
  constructor(
    @Inject(NAVBAR_REPOSITORY)
    private readonly navbarRepository: NavbarRepositoryContract,
  ) {}

  async get(ownerId: string): Promise<NavbarEntity> {
    const navbar = await this.navbarRepository.find(ownerId);
    return navbar ? NavbarFactory.toEntity(navbar) : NavbarFactory.toDefault();
  }

  async update(ownerId: string, dto: UpdateNavbarDto): Promise<NavbarEntity> {
    const navbar = await this.navbarRepository.save(
      ownerId,
      NavbarFactory.toWriteModel(dto),
    );
    return NavbarFactory.toEntity(navbar);
  }
}

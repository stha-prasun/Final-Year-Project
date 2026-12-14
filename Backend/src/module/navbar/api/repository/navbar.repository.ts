import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { NAVBAR_MESSAGES } from '../constants/navbar.constants.js';
import type {
  NavbarRecord,
  NavbarRepositoryContract,
  NavbarWriteModel,
} from '../interface/navbar.interface.js';

@Injectable()
export class NavbarRepository implements NavbarRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  find(ownerId: string): Promise<NavbarRecord | null> {
    return this.prisma.navbar.findUnique({
      where: { ownerId },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async save(ownerId: string, input: NavbarWriteModel): Promise<NavbarRecord> {
    const navbar = await this.prisma.navbar.upsert({
      where: { ownerId },
      update: {
        brand: input.brand,
        logo: input.logo,
        align: input.align,
        bg: input.bg,
        fg: input.fg,
        accent: input.accent,
      },
      create: {
        ownerId,
        brand: input.brand,
        logo: input.logo,
        align: input.align,
        bg: input.bg,
        fg: input.fg,
        accent: input.accent,
      },
    });

    await this.prisma.navbarItem.deleteMany({
      where: { navbarId: navbar.id },
    });

    for (const item of input.items) {
      await this.prisma.navbarItem.create({
        data: {
          navbarId: navbar.id,
          type: item.type,
          label: item.label,
          url: item.url,
          sortOrder: item.sortOrder,
          children:
            item.kids.length > 0
              ? {
                  create: item.kids.map((kid, kidIndex) => ({
                    label: kid.label,
                    url: kid.url,
                    sortOrder: kidIndex,
                  })),
                }
              : undefined,
        },
      });
    }

    const saved = await this.find(ownerId);

    if (!saved) {
      throw new InternalServerErrorException(NAVBAR_MESSAGES.SAVE_FAILED);
    }

    return saved;
  }
}

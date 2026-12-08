import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  NAVBAR_MESSAGES,
  NAVBAR_SINGLETON_ID,
} from '../constants/navbar.constants.js';
import type {
  NavbarRecord,
  NavbarRepositoryContract,
  NavbarWriteModel,
} from '../interface/navbar.interface.js';

@Injectable()
export class NavbarRepository implements NavbarRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  find(): Promise<NavbarRecord | null> {
    return this.prisma.navbar.findUnique({
      where: { id: NAVBAR_SINGLETON_ID },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async save(input: NavbarWriteModel): Promise<NavbarRecord> {
    await this.prisma.$transaction(async (tx) => {
      await tx.navbar.upsert({
        where: { id: NAVBAR_SINGLETON_ID },
        update: {
          brand: input.brand,
          logo: input.logo,
          align: input.align,
          bg: input.bg,
          fg: input.fg,
          accent: input.accent,
        },
        create: {
          id: NAVBAR_SINGLETON_ID,
          brand: input.brand,
          logo: input.logo,
          align: input.align,
          bg: input.bg,
          fg: input.fg,
          accent: input.accent,
        },
      });

      await tx.navbarItem.deleteMany({
        where: { navbarId: NAVBAR_SINGLETON_ID },
      });

      for (const [index, item] of input.items.entries()) {
        await tx.navbarItem.create({
          data: {
            navbarId: NAVBAR_SINGLETON_ID,
            clientId: item.clientId,
            type: item.type,
            label: item.label,
            url: item.url,
            sortOrder: index,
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
    });

    const navbar = await this.find();

    if (!navbar) {
      throw new InternalServerErrorException(NAVBAR_MESSAGES.SAVE_FAILED);
    }

    return navbar;
  }
}

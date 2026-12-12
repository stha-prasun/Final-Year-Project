import { trim } from '../../../../common/normalizers/string.normalizer.js';
import { DEFAULT_NAVBAR } from '../constants/navbar.constants.js';
import type { UpdateNavbarDto } from '../dto/update-navbar.dto.js';
import type { NavbarEntity } from '../entities/navbar.entity.js';
import type {
  NavbarRecord,
  NavbarWriteModel,
} from '../interface/navbar.interface.js';

export class NavbarFactory {
  static toEntity(navbar: NavbarRecord): NavbarEntity {
    return {
      brand: navbar.brand,
      logo: navbar.logo,
      align: navbar.align,
      bg: navbar.bg,
      fg: navbar.fg,
      accent: navbar.accent,
      items: navbar.items.map((item) => {
        const type = item.type;

        if (type === 'drop') {
          return {
            type,
            label: item.label,
            sortOrder: item.sortOrder,
            kids: item.children.map((kid) => ({
              label: kid.label,
              url: kid.url,
            })),
          };
        }

        return {
          type,
          label: item.label,
          sortOrder: item.sortOrder,
          url: item.url ?? undefined,
        };
      }),
    };
  }

  static toWriteModel(dto: UpdateNavbarDto): NavbarWriteModel {
    return {
      brand: trim(dto.brand),
      logo: dto.logo ?? '',
      align: dto.align,
      bg: dto.bg,
      fg: dto.fg,
      accent: dto.accent,
      items: dto.items.map((item) => ({
        type: item.type,
        label: trim(item.label),
        sortOrder: item.sortOrder,
        url: item.type === 'drop' ? null : (item.url ?? ''),
        kids:
          item.type === 'drop'
            ? (item.kids ?? []).map((kid) => ({
                label: trim(kid.label),
                url: kid.url,
              }))
            : [],
      })),
    };
  }

  static toDefault(): NavbarEntity {
    return DEFAULT_NAVBAR;
  }
}

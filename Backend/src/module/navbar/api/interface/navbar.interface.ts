import type {
  Navbar,
  NavbarItem,
  NavbarItemChild,
  NavbarItemType as PrismaNavbarItemType,
} from '../../../../../generated/prisma/client.js';

export type NavbarRecord = Navbar & {
  items: (NavbarItem & { children: NavbarItemChild[] })[];
};

export interface NavbarWriteChild {
  label: string;
  url: string;
}

export interface NavbarWriteItem {
  clientId: number;
  type: PrismaNavbarItemType;
  label: string;
  url: string | null;
  kids: NavbarWriteChild[];
}

export interface NavbarWriteModel {
  brand: string;
  logo: string;
  align: string;
  bg: string;
  fg: string;
  accent: string;
  items: NavbarWriteItem[];
}

export interface NavbarRepositoryContract {
  find(): Promise<NavbarRecord | null>;
  save(input: NavbarWriteModel): Promise<NavbarRecord>;
}

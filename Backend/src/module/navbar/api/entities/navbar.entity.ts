export type NavbarItemType = 'link' | 'drop' | 'btn';

export class NavbarChildEntity {
  label!: string;
  url!: string;
}

export class NavbarItemEntity {
  type!: NavbarItemType;
  label!: string;
  sortOrder!: number;
  url?: string;
  kids?: NavbarChildEntity[];
}

export class NavbarEntity {
  brand!: string;
  logo!: string;
  align!: string;
  bg!: string;
  fg!: string;
  accent!: string;
  items!: NavbarItemEntity[];
}

import type { NavbarEntity } from '../entities/navbar.entity.js';

export const NAVBAR_SINGLETON_ID = 'main';

export const NAVBAR_REPOSITORY = Symbol('NAVBAR_REPOSITORY');

export const NAVBAR_ITEM_TYPES = ['link', 'drop', 'btn'] as const;

export const NAVBAR_ALIGNS = ['flex-start', 'center', 'flex-end'] as const;

export const NAVBAR_MAX_ITEMS = 30;

export const NAVBAR_MAX_ITEM_CHILDREN = 20;

export const NAVBAR_MAX_LABEL_LENGTH = 60;

export const NAVBAR_MAX_BRAND_LENGTH = 80;

export const NAVBAR_MAX_URL_LENGTH = 2048;

export const NAVBAR_MAX_LOGO_LENGTH = 2_000_000;

export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const NAVBAR_MESSAGES = {
  UPDATED: 'Navbar updated',
  SAVE_FAILED: 'Navbar could not be saved',
} as const;

export const DEFAULT_NAVBAR: NavbarEntity = {
  brand: 'Tvashta',
  logo: '',
  align: 'flex-end',
  bg: '#ffffff',
  fg: '#1F2B26',
  accent: '#FAC461',
  items: [
    { type: 'link', label: 'Home', sortOrder: 0, url: '/' },
    {
      type: 'drop',
      label: 'Menu',
      sortOrder: 1,
      kids: [
        { label: 'Coffee', url: '/menu/coffee' },
        { label: 'Pastries', url: '/menu/pastries' },
      ],
    },
    { type: 'link', label: 'About', sortOrder: 2, url: '/about' },
    { type: 'link', label: 'Gallery', sortOrder: 3, url: '/gallery' },
    { type: 'btn', label: 'Contact', sortOrder: 4, url: '/contact' },
  ],
};

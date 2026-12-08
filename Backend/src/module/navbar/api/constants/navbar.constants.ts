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
    { id: 1, type: 'link', label: 'Home', url: '/' },
    {
      id: 2,
      type: 'drop',
      label: 'Menu',
      kids: [
        { label: 'Coffee', url: '/menu/coffee' },
        { label: 'Pastries', url: '/menu/pastries' },
      ],
    },
    { id: 3, type: 'link', label: 'About', url: '/about' },
    { id: 4, type: 'link', label: 'Gallery', url: '/gallery' },
    { id: 5, type: 'btn', label: 'Contact', url: '/contact' },
  ],
};

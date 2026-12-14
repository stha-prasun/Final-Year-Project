import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import {
  PrismaClient,
  Role,
  NavbarItemType,
} from '../generated/prisma/client.js';

const REQUIRED_ENV_VARS = [
  'DATABASE_URL',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
] as const;

const DEFAULT_NAVBAR = {
  brand: 'Tvashta',
  logo: '',
  align: 'flex-end',
  bg: '#ffffff',
  fg: '#1F2B26',
  accent: '#FAC461',
  items: [
    { type: NavbarItemType.link, label: 'Home', url: '/', kids: [] },
    {
      type: NavbarItemType.drop,
      label: 'Menu',
      url: null,
      kids: [
        { label: 'Coffee', url: '/menu/coffee' },
        { label: 'Pastries', url: '/menu/pastries' },
      ],
    },
    { type: NavbarItemType.link, label: 'About', url: '/about', kids: [] },
    { type: NavbarItemType.link, label: 'Gallery', url: '/gallery', kids: [] },
    {
      type: NavbarItemType.btn,
      label: 'Contact',
      url: '/contact',
      kids: [],
    },
  ],
} as const;

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function main(): Promise<void> {
  for (const name of REQUIRED_ENV_VARS) {
    getRequiredEnv(name);
  }

  const email = getRequiredEnv('ADMIN_EMAIL');
  const password = getRequiredEnv('ADMIN_PASSWORD');
  const name = process.env.ADMIN_NAME?.trim() || 'Admin';

  const adapter = new PrismaPg({
    connectionString: getRequiredEnv('DATABASE_URL'),
  });
  const prisma = new PrismaClient({ adapter });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await prisma.user.findUnique({ where: { email } });

    const admin = await prisma.user.upsert({
      where: { email },
      update: { name, password: passwordHash, role: Role.ADMIN },
      create: { email, name, password: passwordHash, role: Role.ADMIN },
    });

    console.log(
      `${existing ? 'Updated' : 'Created'} admin user: ${admin.email}`,
    );

    const existingNavbar = await prisma.navbar.findUnique({
      where: { ownerId: admin.id },
    });

    if (existingNavbar) {
      console.log('Default navbar already exists, skipped');
    } else {
      await prisma.navbar.create({
        data: {
          ownerId: admin.id,
          brand: DEFAULT_NAVBAR.brand,
          logo: DEFAULT_NAVBAR.logo,
          align: DEFAULT_NAVBAR.align,
          bg: DEFAULT_NAVBAR.bg,
          fg: DEFAULT_NAVBAR.fg,
          accent: DEFAULT_NAVBAR.accent,
          items: {
            create: DEFAULT_NAVBAR.items.map((item, index) => ({
              type: item.type,
              label: item.label,
              url: item.url,
              sortOrder: index,
              children: {
                create: item.kids.map((kid, kidIndex) => ({
                  label: kid.label,
                  url: kid.url,
                  sortOrder: kidIndex,
                })),
              },
            })),
          },
        },
      });
      console.log('Created default navbar');
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Admin seed failed: ${message}`);
  process.exitCode = 1;
});

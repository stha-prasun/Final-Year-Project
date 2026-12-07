import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '../generated/prisma/client.js';

const REQUIRED_ENV_VARS = [
  'DATABASE_URL',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
] as const;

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
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Admin seed failed: ${message}`);
  process.exitCode = 1;
});

import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  await prisma.users.upsert({
    where: { email: 'admin@jomoro.com' },
    update: {},
    create: {
      first_name: 'Admin',
      last_name: 'Jomoro',
      email: 'admin@jomoro.com',
      password: 'admin12345',
      role: 'ADMIN',
    },
  });
  console.log('Auth seed completed.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

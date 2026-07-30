import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Initializing LMS Production Database Infrastructure...');

  // ─── TENANTS & ORGANIZATIONS ──────────────────────────────────────────────────
  const tenant1 = await prisma.tenant.upsert({
    where: { slug: 'global-university' },
    update: {},
    create: {
      name: 'Global University',
      slug: 'global-university',
      settings: {
        isPremium: true,
        maxStudents: 100000,
        maxInstructors: 1000,
        enableLiveClasses: true,
        enableAI: true,
        themeColor: '#4F46E5',
      },
    },
  });

  const tenant2 = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Organization',
      slug: 'default',
      settings: {
        isPremium: true,
        maxStudents: 5000,
      },
    },
  });

  console.log(`✅ Production Tenants initialized: ${tenant1.name}, ${tenant2.name}`);
  console.log('🔒 Production Security Policy: Zero demo accounts seeded. Accounts exist strictly through registration or admin management.');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

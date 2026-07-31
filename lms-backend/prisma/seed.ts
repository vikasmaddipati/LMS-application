import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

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

  const defaultPasswordHash = await bcrypt.hash('password123', 10);

  const demoUsers = [
    {
      email: 'kranthi@teacher.com',
      firstName: 'Kranthi',
      lastName: 'Kumar',
      role: 'TEACHER',
    },
    {
      email: 'admin@lms.com',
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
    },
    {
      email: 'superadmin@lms.com',
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
    },
    {
      email: 'instructor@lms.com',
      firstName: 'Lead',
      lastName: 'Instructor',
      role: 'INSTRUCTOR',
    },
    {
      email: 'student@lms.com',
      firstName: 'Alex',
      lastName: 'Student',
      role: 'STUDENT',
    },
  ];

  for (const u of demoUsers) {
    const existing = await prisma.user.findFirst({ where: { email: u.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          tenantId: tenant1.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          role: u.role as any,
          passwordHash: defaultPasswordHash,
          isEmailVerified: true,
        },
      });
      console.log(`👤 Seeded user: ${u.email} (${u.role})`);
    }
  }
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

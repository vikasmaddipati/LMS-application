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

  // ─── SEED DEFAULT MARKETPLACE & LIVE COURSES ─────────────────────────────────
  const instructorUser = await prisma.user.findFirst({ where: { email: 'instructor@lms.com' } });
  const instId = instructorUser ? instructorUser.id : (await prisma.user.findFirst())?.id || '';

  const defaultCourses = [
    {
      id: 'c1',
      title: 'hydizo development course',
      slug: 'hydizo-development-course',
      description: 'Complete hands-on hydizo fullstack software engineering course from scratch with live WebRTC classes, assignments, and real-world projects.',
      price: 1499,
      status: 'PUBLISHED' as const,
      thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
    },
    {
      id: 'c2',
      title: 'Course A - Fullstack Web Development',
      slug: 'course-a-fullstack-web-development',
      description: 'Master HTML, CSS, JavaScript, React, Node.js, and Fullstack Web Architectures with step-by-step guidance.',
      price: 1999,
      status: 'PUBLISHED' as const,
      thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
    },
    {
      id: 'c3',
      title: 'Course B - React & Microservices',
      slug: 'course-b-react-microservices',
      description: 'Build scalable microservices with NestJS, Docker, and React frontend applications.',
      price: 2499,
      status: 'PUBLISHED' as const,
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600',
    },
    {
      id: 'c4',
      title: 'Course C - Data Structures & Algorithms',
      slug: 'course-c-data-structures-algorithms',
      description: 'Comprehensive Data Structures, Algorithms, System Design, and Technical Interview prep.',
      price: 1299,
      status: 'PUBLISHED' as const,
      thumbnailUrl: 'https://images.unsplash.com/photo-1516116211223-4c591733c241?w=600',
    },
  ];

  for (const c of defaultCourses) {
    await prisma.course.upsert({
      where: { id: c.id },
      update: {
        title: c.title,
        price: c.price,
        status: c.status,
        description: c.description,
        thumbnailUrl: c.thumbnailUrl,
      },
      create: {
        id: c.id,
        tenantId: tenant1.id,
        instructorId: instId,
        title: c.title,
        slug: c.slug,
        description: c.description,
        price: c.price,
        status: c.status,
        thumbnailUrl: c.thumbnailUrl,
      },
    });
    console.log(`📚 Seeded course: ${c.title} (${c.id})`);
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

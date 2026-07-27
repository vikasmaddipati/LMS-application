import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting LMS database seed...');

  // ─── TENANTS ─────────────────────────────────────────────────────────────────
  const tenant1 = await prisma.tenant.upsert({
    where: { slug: 'global-university' },
    update: {},
    create: {
      name: 'Global University',
      slug: 'global-university',
      settings: { isPremium: true, maxStudents: 10000, maxInstructors: 100, enableLiveClasses: true, enableAI: true, themeColor: '#4F46E5' },
    },
  });

  const tenant2 = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Organization',
      slug: 'default',
      settings: { isPremium: false, maxStudents: 500 },
    },
  });

  console.log(`✅ Tenants created: ${tenant1.name}, ${tenant2.name}`);

  // ─── PASSWORDS ────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin@123', 10);
  const instructorHash = await bcrypt.hash('Instructor@123', 10);
  const studentHash = await bcrypt.hash('Student@123', 10);

  // ─── SUPER ADMIN ──────────────────────────────────────────────────────────────
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'superadmin@lms.com' } },
    update: {},
    create: { tenantId: tenant1.id, email: 'superadmin@lms.com', firstName: 'Super', lastName: 'Admin', passwordHash: adminHash, role: Role.SUPER_ADMIN, isEmailVerified: true },
  });

  // ─── ADMIN ────────────────────────────────────────────────────────────────────
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'admin@global-university.edu' } },
    update: {},
    create: { tenantId: tenant1.id, email: 'admin@global-university.edu', firstName: 'Alex', lastName: 'Thompson', passwordHash: adminHash, role: Role.ADMIN, isEmailVerified: true },
  });

  // ─── INSTRUCTORS ──────────────────────────────────────────────────────────────
  const ins1 = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'sarah.chen@global-university.edu' } },
    update: {},
    create: { tenantId: tenant1.id, email: 'sarah.chen@global-university.edu', firstName: 'Sarah', lastName: 'Chen', passwordHash: instructorHash, role: Role.INSTRUCTOR, isEmailVerified: true, phone: '+91-9876543210' },
  });

  const ins2 = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'james.wilson@global-university.edu' } },
    update: {},
    create: { tenantId: tenant1.id, email: 'james.wilson@global-university.edu', firstName: 'James', lastName: 'Wilson', passwordHash: instructorHash, role: Role.INSTRUCTOR, isEmailVerified: true },
  });

  const ins3 = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant1.id, email: 'priya.sharma@global-university.edu' } },
    update: {},
    create: { tenantId: tenant1.id, email: 'priya.sharma@global-university.edu', firstName: 'Priya', lastName: 'Sharma', passwordHash: instructorHash, role: Role.INSTRUCTOR, isEmailVerified: true },
  });

  console.log('✅ Instructors: 3 created');

  // ─── STUDENTS ─────────────────────────────────────────────────────────────────
  const studentData = [
    { firstName: 'Emma', lastName: 'Davis', email: 'emma.davis@student.edu' },
    { firstName: 'Liam', lastName: 'Martinez', email: 'liam.martinez@student.edu' },
    { firstName: 'Olivia', lastName: 'Johnson', email: 'olivia.johnson@student.edu' },
    { firstName: 'Noah', lastName: 'Williams', email: 'noah.williams@student.edu' },
    { firstName: 'Ava', lastName: 'Brown', email: 'ava.brown@student.edu' },
    { firstName: 'Ethan', lastName: 'Jones', email: 'ethan.jones@student.edu' },
    { firstName: 'Sophia', lastName: 'Garcia', email: 'sophia.garcia@student.edu' },
    { firstName: 'Mason', lastName: 'Miller', email: 'mason.miller@student.edu' },
    { firstName: 'Isabella', lastName: 'Taylor', email: 'isabella.taylor@student.edu' },
    { firstName: 'Logan', lastName: 'Moore', email: 'logan.moore@student.edu' },
  ];

  const students = await Promise.all(
    studentData.map(s =>
      prisma.user.upsert({
        where: { tenantId_email: { tenantId: tenant1.id, email: s.email } },
        update: {},
        create: { tenantId: tenant1.id, email: s.email, firstName: s.firstName, lastName: s.lastName, passwordHash: studentHash, role: Role.STUDENT, isEmailVerified: true },
      })
    )
  );

  console.log(`✅ Students: ${students.length} created`);

  // ─── COURSES ──────────────────────────────────────────────────────────────────
  const c1 = await prisma.course.upsert({
    where: { tenantId_slug: { tenantId: tenant1.id, slug: 'react-nextjs-architecture' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      instructorId: ins1.id,
      title: 'Advanced React & Next.js Architecture',
      slug: 'react-nextjs-architecture',
      description: 'Master enterprise-grade React patterns, Next.js App Router, Server Components, and production deployment strategies.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      price: 4999,
      status: 'PUBLISHED',
    },
  });

  const c2 = await prisma.course.upsert({
    where: { tenantId_slug: { tenantId: tenant1.id, slug: 'system-design-engineers' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      instructorId: ins2.id,
      title: 'System Design for Software Engineers',
      slug: 'system-design-engineers',
      description: 'Design scalable distributed systems — load balancing, caching, databases, microservices, real-world case studies.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
      price: 5999,
      status: 'PUBLISHED',
    },
  });

  const c3 = await prisma.course.upsert({
    where: { tenantId_slug: { tenantId: tenant1.id, slug: 'ml-fundamentals-python' } },
    update: {},
    create: {
      tenantId: tenant1.id,
      instructorId: ins3.id,
      title: 'Machine Learning Fundamentals with Python',
      slug: 'ml-fundamentals-python',
      description: 'From linear regression to neural networks. Hands-on projects with scikit-learn, pandas, and real datasets.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800',
      price: 3999,
      status: 'PUBLISHED',
    },
  });

  console.log('✅ Courses: 3 created');

  // ─── MARKETPLACE PRODUCTS ───────────────────────────────────────────────────
  await prisma.marketplaceProduct.upsert({
    where: { id: 'prod-1' },
    update: {},
    create: {
      id: 'prod-1',
      tenantId: tenant1.id,
      title: 'Advanced React & Next.js Architecture',

      description: 'Master enterprise-grade React patterns, Next.js App Router, Server Components, and production deployment strategies.',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      price: 4999,
      discountPrice: 1499,
      instructorName: 'Dr. Sarah Chen',
      category: 'Web Development',
      rating: 4.9,
      enrolledStudents: 15402,

    },
  });

  await prisma.marketplaceProduct.upsert({
    where: { id: 'prod-2' },
    update: {},
    create: {
      id: 'prod-2',
      tenantId: tenant1.id,
      title: 'System Design for Software Engineers',

      description: 'Design scalable distributed systems — load balancing, caching, databases, microservices, real-world case studies.',
      thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
      price: 5999,
      discountPrice: 2499,
      instructorName: 'Prof. James Wilson',
      category: 'Software Engineering',
      rating: 4.8,
      enrolledStudents: 8900,

    },
  });

  await prisma.marketplaceProduct.upsert({
    where: { id: 'prod-3' },
    update: {},
    create: {
      id: 'prod-3',
      tenantId: tenant1.id,
      title: 'Machine Learning Fundamentals with Python',

      description: 'From linear regression to neural networks. Hands-on projects with scikit-learn, pandas, and real datasets.',
      thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800',
      price: 3999,
      discountPrice: 1999,
      instructorName: 'Dr. Priya Sharma',
      category: 'Data Science & AI',
      rating: 4.9,
      enrolledStudents: 12100,

    },
  });


  // ─── ENROLLMENTS ──────────────────────────────────────────────────────────────
  for (let i = 0; i < 5; i++) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: students[i].id, courseId: c1.id } },
      update: {},
      create: { userId: students[i].id, courseId: c1.id, enrolledAt: new Date(Date.now() - i * 86400000), progressPct: Math.floor(Math.random() * 80) },
    });
  }

  for (let i = 0; i < 3; i++) {
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: students[i].id, courseId: c2.id } },
      update: {},
      create: { userId: students[i].id, courseId: c2.id, enrolledAt: new Date(), progressPct: Math.floor(Math.random() * 50) },
    });
  }

  console.log('✅ Enrollments: 8 created');

  console.log('\n🎉 Seed complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Tenant slug   : global-university');
  console.log('  Super Admin   : superadmin@lms.com / Admin@123');
  console.log('  Admin         : admin@global-university.edu / Admin@123');
  console.log('  Instructor    : sarah.chen@global-university.edu / Instructor@123');
  console.log('  Student       : emma.davis@student.edu / Student@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());

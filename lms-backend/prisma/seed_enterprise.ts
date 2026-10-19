import { PrismaClient, LeadStage } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Enterprise LMS Data Synchronization...');

  // 1. Get or create primary tenant
  let tenant = await prisma.tenant.findFirst({
    where: { slug: 'global-university' },
  });

  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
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
  }

  const tenantId = tenant.id;
  const defaultPasswordHash = await bcrypt.hash('password123', 10);

  // 2. Core Role Users
  const userSeeds = [
    {
      email: 'superadmin@lms.com',
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
    },
    {
      email: 'admin@lms.com',
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
    },
    {
      email: 'instructor@lms.com',
      firstName: 'Lead',
      lastName: 'Instructor',
      role: 'INSTRUCTOR',
    },
    {
      email: 'kranthi@teacher.com',
      firstName: 'Kranthi',
      lastName: 'Kumar',
      role: 'TEACHER',
    },
    {
      email: 'student@lms.com',
      firstName: 'Alex',
      lastName: 'Student',
      role: 'STUDENT',
    },
    {
      email: 'parent@lms.com',
      firstName: 'Patricia',
      lastName: 'Parent',
      role: 'PARENT',
    },
    {
      email: 'partner@lms.com',
      firstName: 'Perry',
      lastName: 'Partner',
      role: 'PARTNER',
    },
    {
      email: 'sarah.student@lms.com',
      firstName: 'Sarah',
      lastName: 'Student',
      role: 'STUDENT',
    },
  ];

  const userMap = new Map<string, any>();

  for (const u of userSeeds) {
    let user = await prisma.user.findFirst({ where: { email: u.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          tenantId,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          role: u.role as any,
          passwordHash: defaultPasswordHash,
          isEmailVerified: true,
        },
      });
      console.log(`👤 Created user: ${u.email} (${u.role})`);
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          role: u.role as any,
          tenantId,
        },
      });
      console.log(`✓ Synchronized user: ${u.email} (${u.role})`);
    }
    userMap.set(u.email, user);
  }

  const instructorUser = userMap.get('instructor@lms.com')!;
  const studentUser = userMap.get('student@lms.com')!;
  const parentUser = userMap.get('parent@lms.com')!;
  const partnerUser = userMap.get('partner@lms.com')!;
  const sarahUser = userMap.get('sarah.student@lms.com')!;

  // 3. Parent-Child Relationship Configuration in StudentProfile
  await prisma.studentProfile.upsert({
    where: { userId: studentUser.id },
    create: {
      userId: studentUser.id,
      mobile: '+919999999999',
      gradeClass: '12th Grade',
      college: 'Global University College of Engineering',
      school: 'Global Senior Campus',
      academicLevel: 'Senior Secondary',
      preferredLanguage: 'English',
      goals: ['Master System Design', 'Full-Stack Architecture'],
      interests: ['Distributed Systems', 'Cloud Computing', 'React'],
      skills: ['TypeScript', 'Node.js', 'Next.js'],
      bio: 'Honors student in computer science & distributed systems.',
      completionPct: 100,
      isOnboardingDone: true,
      socialLinks: {
        parentId: parentUser.id,
        parentEmail: 'parent@lms.com',
        parentPhone: '+919888888888',
        relationship: 'Son',
        github: 'https://github.com/alex-student',
      },
    },
    update: {
      gradeClass: '12th Grade',
      college: 'Global University College of Engineering',
      school: 'Global Senior Campus',
      academicLevel: 'Senior Secondary',
      completionPct: 100,
      isOnboardingDone: true,
      socialLinks: {
        parentId: parentUser.id,
        parentEmail: 'parent@lms.com',
        parentPhone: '+919888888888',
        relationship: 'Son',
        github: 'https://github.com/alex-student',
      },
    },
  });

  await prisma.studentProfile.upsert({
    where: { userId: sarahUser.id },
    create: {
      userId: sarahUser.id,
      mobile: '+919999999998',
      gradeClass: '10th Grade',
      college: 'Global High School',
      school: 'Global Junior Campus',
      academicLevel: 'Secondary School',
      preferredLanguage: 'English',
      goals: ['Foundations of Computer Science', 'Algebra & Physics'],
      interests: ['Robotics', 'Mathematics', 'Biology'],
      skills: ['Python Basics', 'Algorithms'],
      bio: 'Enthusiastic STEM learner.',
      completionPct: 100,
      isOnboardingDone: true,
      socialLinks: {
        parentId: parentUser.id,
        parentEmail: 'parent@lms.com',
        parentPhone: '+919888888888',
        relationship: 'Daughter',
      },
    },
    update: {
      gradeClass: '10th Grade',
      school: 'Global Junior Campus',
      academicLevel: 'Secondary School',
      completionPct: 100,
      isOnboardingDone: true,
      socialLinks: {
        parentId: parentUser.id,
        parentEmail: 'parent@lms.com',
        parentPhone: '+919888888888',
        relationship: 'Daughter',
      },
    },
  });

  console.log('✓ Parent-child profiles linked for Alex Student and Sarah Student.');

  // 4. Ensure Courses
  const coursesData = [
    {
      id: 'c1',
      title: 'Fullstack Web Development & System Design',
      slug: 'fullstack-web-development-system-design',
      description: 'Comprehensive enterprise system design, high availability, and modern full-stack web applications.',
      price: 4999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1600&auto=format&fit=crop',
    },
    {
      id: 'c2',
      title: 'Course A - React & Distributed Architecture',
      slug: 'react-distributed-architecture',
      description: 'Advanced React patterns, micro frontends, and event-driven architecture.',
      price: 3499,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
    },
    {
      id: 'c3',
      title: 'Course B - Data Structures & Algorithms',
      slug: 'data-structures-algorithms-typescript',
      description: 'Master core computational problem solving, graph algorithms, and dynamic programming.',
      price: 2999,
      status: 'PUBLISHED',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600',
    },
  ];

  for (const c of coursesData) {
    await prisma.course.upsert({
      where: { id: c.id },
      create: {
        id: c.id,
        tenantId,
        instructorId: instructorUser.id,
        title: c.title,
        slug: c.slug,
        description: c.description,
        price: c.price,
        status: c.status as any,
        thumbnailUrl: c.thumbnailUrl,
      },
      update: {
        tenantId,
        instructorId: instructorUser.id,
        title: c.title,
        slug: c.slug,
        status: c.status as any,
      },
    });
  }

  // 5. Sections and Lessons for Course c1
  let sec1 = await prisma.section.findFirst({
    where: { courseId: 'c1', title: 'Module 1: Core System Architecture' },
  });
  if (!sec1) {
    sec1 = await prisma.section.create({
      data: {
        courseId: 'c1',
        title: 'Module 1: Core System Architecture',
        orderIndex: 0,
      },
    });
  }

  let sec2 = await prisma.section.findFirst({
    where: { courseId: 'c1', title: 'Module 2: Advanced Scalability & Microservices' },
  });
  if (!sec2) {
    sec2 = await prisma.section.create({
      data: {
        courseId: 'c1',
        title: 'Module 2: Advanced Scalability & Microservices',
        orderIndex: 1,
      },
    });
  }

  const lessonSeeds = [
    {
      sectionId: sec1.id,
      title: 'Day 1: High Availability & Load Balancing',
      orderIndex: 0,
      durationSeconds: 2700,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      isFreePreview: true,
    },
    {
      sectionId: sec1.id,
      title: 'Day 2: Microservices & Event Streams',
      orderIndex: 1,
      durationSeconds: 3030,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      isFreePreview: false,
    },
    {
      sectionId: sec2.id,
      title: 'Day 3: Database Sharding & Read Replicas',
      orderIndex: 0,
      durationSeconds: 3300,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      isFreePreview: false,
    },
    {
      sectionId: sec2.id,
      title: 'Day 4: Distributed Caching & Invalidation',
      orderIndex: 1,
      durationSeconds: 2400,
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      isFreePreview: false,
    },
  ];

  const createdLessons: any[] = [];
  for (const l of lessonSeeds) {
    let lesson = await prisma.lesson.findFirst({
      where: { sectionId: l.sectionId, title: l.title },
    });
    if (!lesson) {
      lesson = await prisma.lesson.create({ data: l });
    }
    createdLessons.push(lesson);
  }

  console.log(`✓ Seeded ${createdLessons.length} lessons across sections.`);

  // 6. Enrollments
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: studentUser.id,
        courseId: 'c1',
      },
    },
    create: {
      userId: studentUser.id,
      courseId: 'c1',
      progressPct: 50,
    },
    update: {
      progressPct: 50,
    },
  });

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: studentUser.id,
        courseId: 'c2',
      },
    },
    create: {
      userId: studentUser.id,
      courseId: 'c2',
      progressPct: 25,
    },
    update: {
      progressPct: 25,
    },
  });

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: sarahUser.id,
        courseId: 'c3',
      },
    },
    create: {
      userId: sarahUser.id,
      courseId: 'c3',
      progressPct: 75,
    },
    update: {
      progressPct: 75,
    },
  });

  console.log('✓ Course enrollments active for student and children.');

  // 7. Video Interaction Events for Completed Lessons
  if (createdLessons.length > 0) {
    const existingEvents = await prisma.videoInteractionEvent.count({
      where: { userId: studentUser.id, tenantId },
    });
    if (existingEvents === 0) {
      await prisma.videoInteractionEvent.create({
        data: {
          tenantId,
          userId: studentUser.id,
          lessonId: createdLessons[0].id,
          eventType: 'COMPLETE',
          timestampSec: 2700,
        },
      });
      await prisma.videoInteractionEvent.create({
        data: {
          tenantId,
          userId: studentUser.id,
          lessonId: createdLessons[1].id,
          eventType: 'COMPLETE',
          timestampSec: 3030,
        },
      });
    }
  }

  // 8. Assignments & Submissions
  let assign1 = await prisma.assignment.findFirst({
    where: { courseId: 'c1', title: 'Distributed Systems Architecture Homework' },
  });
  if (!assign1) {
    assign1 = await prisma.assignment.create({
      data: {
        tenantId,
        courseId: 'c1',
        title: 'Distributed Systems Architecture Homework',
        description: 'Design and diagram an enterprise e-commerce platform with event-driven inventory updates.',
        maxScore: 100,
        dueDate: new Date(Date.now() + 5 * 86400000),
        allowLateSubmit: true,
      },
    });
  }

  let assign2 = await prisma.assignment.findFirst({
    where: { courseId: 'c1', title: 'React Performance & Caching Project' },
  });
  if (!assign2) {
    assign2 = await prisma.assignment.create({
      data: {
        tenantId,
        courseId: 'c1',
        title: 'React Performance & Caching Project',
        description: 'Implement memoization and custom cache invalidation hooks for real-time dashboards.',
        maxScore: 100,
        dueDate: new Date(Date.now() + 12 * 86400000),
        allowLateSubmit: true,
      },
    });
  }

  // Submission 1: Graded
  const sub1 = await prisma.assignmentSubmission.findFirst({
    where: { assignmentId: assign1.id, studentId: studentUser.id },
  });
  if (!sub1) {
    await prisma.assignmentSubmission.create({
      data: {
        assignmentId: assign1.id,
        studentId: studentUser.id,
        submissionText: 'https://github.com/alex-student/distributed-architecture-assignment',
        fileUrl: 'https://cdn.example.com/submissions/alex-assignment1.pdf',
        fileType: 'PDF',
        gradedScore: 94,
        teacherNote: 'Outstanding architectural diagram and accurate handling of eventual consistency!',
        submittedAt: new Date(Date.now() - 2 * 86400000),
      },
    });
  }

  // Submission 2: Pending Grading (To test instructor grading feature)
  const sub2 = await prisma.assignmentSubmission.findFirst({
    where: { assignmentId: assign2.id, studentId: studentUser.id },
  });
  if (!sub2) {
    await prisma.assignmentSubmission.create({
      data: {
        assignmentId: assign2.id,
        studentId: studentUser.id,
        submissionText: 'Implemented custom useCache hook and virtualized list for 100,000 items.',
        fileUrl: 'https://cdn.example.com/submissions/alex-assignment2.pdf',
        fileType: 'PDF',
        gradedScore: null,
        submittedAt: new Date(Date.now() - 3600000),
      },
    });
  }

  console.log('✓ Assignments and submissions seeded for grading.');

  // 9. Exam Paper Submission
  const exam = await prisma.examTestPaper.findFirst({
    where: { tenantId },
  });
  if (exam) {
    const existingExamSub = await prisma.examPaperSubmission.findFirst({
      where: { userId: studentUser.id, examId: exam.id },
    });
    if (!existingExamSub) {
      await prisma.examPaperSubmission.create({
        data: {
          tenantId,
          examId: exam.id,
          userId: studentUser.id,
          score: 282,
          totalMarks: exam.totalMarks || 300,
          accuracyPct: 94.0,
          timeTakenSec: 4200,
          rank: 1,
          percentile: 99.4,
          status: 'COMPLETED',
          answersJson: { q1: 'A', q2: 'C', q3: 'B' },
          violationsCount: 0,
        },
      });
      console.log('✓ Alex Student assessment submission created.');
    }
  }

  // 10. Partner Commissions & Leads
  const existingLeads = await prisma.lead.count({
    where: { tenantId, partnerId: partnerUser.id },
  });
  if (existingLeads === 0) {
    const lead1 = await prisma.lead.create({
      data: {
        tenantId,
        partnerId: partnerUser.id,
        name: 'TechCorp Corporate Training',
        email: 'training@techcorp.com',
        phone: '+919876543210',
        stage: LeadStage.CONTACTED,
        potentialValue: 150000,
        scoreCategory: 'Hot',
        leadScore: 90,
      },
    });

    const lead2 = await prisma.lead.create({
      data: {
        tenantId,
        partnerId: partnerUser.id,
        name: 'Apex Academy Engineering Cohort',
        email: 'director@apexacademy.edu',
        phone: '+919876543211',
        stage: LeadStage.CONVERTED,
        potentialValue: 280000,
        scoreCategory: 'Hot',
        leadScore: 98,
      },
    });

    await prisma.partnerCommission.create({
      data: {
        tenantId,
        partnerId: partnerUser.id,
        leadId: lead2.id,
        amount: 28000,
        status: 'PAID',
      },
    });

    await prisma.partnerCommission.create({
      data: {
        tenantId,
        partnerId: partnerUser.id,
        leadId: lead1.id,
        amount: 15000,
        status: 'PENDING',
      },
    });

    await prisma.partnerInvoice.create({
      data: {
        tenantId,
        partnerId: partnerUser.id,
        totalAmount: 28000,
        status: 'PAID',
        periodStart: new Date(Date.now() - 30 * 86400000),
        periodEnd: new Date(),
      },
    });

    console.log('✓ Partner leads, commissions, and invoices generated.');
  }

  console.log('🎉 Enterprise LMS sample data synchronized successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Data synchronization error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

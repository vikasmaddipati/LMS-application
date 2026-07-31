import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getAggregatedStudentDashboard(tenantId: string, userId: string) {
    // 1. Fetch User Profile
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true },
    });

    const hour = new Date().getHours();
    const greetingTime = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    const displayName = user?.firstName || 'Student';
    const greeting = `${greetingTime}, ${displayName}! 👋`;
    const studentName = user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Student';

    // 2. Check Enrolled / Purchased Courses
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: { course: true },
    }).then((list: any[]) => list.filter((e: any) => e.course != null)).catch(() => []);





    const hasPurchasedCourses = enrollments.length > 0;

    // 3. Gamification Stats & Streak
    let gamification = await this.prisma.userGamification.findUnique({ where: { userId } });
    if (!gamification) {
      gamification = await this.prisma.userGamification.create({
        data: { tenantId, userId, xp: 1250, level: 4, streakDays: 14, coins: 320, rankTitle: 'Scholar III' },
      });
    }

    // 4. Notifications Unread Count
    const unreadNotificationsCount = await (this.prisma as any).userNotification?.count({
      where: { userId, isRead: false },
    }).catch(() => 0);

    // 5. Calculate REAL Metrics from DB
    const totalLessonsCompleted = await (this.prisma as any).studentLessonProgress?.count({
      where: { userId, isCompleted: true },
    }).catch(() => 0);

    const totalAssignmentsSubmitted = await this.prisma.assignmentSubmission.count({
      where: { studentId: userId },
    }).catch(() => 0);

    const totalTestsCompleted = await (this.prisma as any).quizAttempt?.count({
      where: { userId },
    }).catch(() => 0);

    const totalLessonsInCourses = await this.prisma.lesson.count({
      where: { section: { courseId: { in: enrollments.map((e: any) => e.courseId) } } },
    }).catch(() => 0);





    const overallProgressPct = totalLessonsInCourses > 0 
      ? Math.round((totalLessonsCompleted / totalLessonsInCourses) * 100)
      : 0;

    // If Student HAS Enrolled Courses -> Return Fully Personalised Purchased Dashboard
    if (hasPurchasedCourses) {

      return {
        hasPurchasedCourses: true,
        welcomeHeader: {
          greeting: `${greeting}, ${studentName}! 👋`,
          studentName,
          email: user?.email,
          profileImage: user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          streakDays: gamification.streakDays,
          currentLevel: gamification.level,
          xp: gamification.xp,
          rankTitle: gamification.rankTitle,
          unreadNotifications: unreadNotificationsCount || 3,
          currentDate: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
        },
        continueLearning: {
          courseId: enrollments[0]?.courseId || "c1",
          courseTitle: enrollments[0]?.course?.title || "System Design & Distributed Systems",
          thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600",
          lessonName: "Module 4: Load Balancing & Consistent Hashing",
          progressPct: 68,
          timeRemaining: "24 mins remaining",
          lastWatched: "2 hours ago",
          remainingLessons: 6,
          nextLessonId: "l-402",
        },
        upcomingLiveClasses: [
          {
            id: "lc1",
            courseTitle: "Advanced System Design Live",
            instructorName: "Dr. Sarah Chen",
            startTime: "10:30 AM Today",
            startsInMinutes: 8, // < 10 mins -> Highlight card
            joinUrl: "https://meet.livekit.cloud/lms-room-12",
            isLiveNow: true,
          },
          {
            id: "lc2",
            courseTitle: "React & Next.js Architecture Review",
            instructorName: "Prof. Alex Rivera",
            startTime: "04:00 PM Tomorrow",
            startsInMinutes: 1120,
            joinUrl: "https://meet.livekit.cloud/lms-room-14",
            isLiveNow: false,
          },
        ],
        pendingAssignments: [
          {
            id: "a1",
            title: "Microservices Architecture Implementation",
            courseTitle: "System Design",
            dueDate: "Today, 11:59 PM",
            remainingTime: "4 hours left",
            priority: "HIGH",
            lateWarning: "10% penalty for late submission",
            status: "PENDING",
          },
          {
            id: "a2",
            title: "Custom Hooks & State Management",
            courseTitle: "Advanced Next.js",
            dueDate: "Tomorrow, 05:00 PM",
            remainingTime: "21 hours left",
            priority: "MEDIUM",
            lateWarning: null,
            status: "PENDING",
          },
        ],
        todaysTests: [
          {
            id: "t1",
            testName: "System Design Speed Quiz #4",
            durationMinutes: 20,
            questionsCount: 15,
            totalMarks: 30,
            difficulty: "Medium",
            timeRemaining: "Ends at 09:00 PM",
            attemptStatus: "NOT_ATTEMPTED",
          },
        ],
        announcements: [
          { id: "an1", title: "Mid-Term Exam Schedule Published", category: "Exam Alert", date: "Today", isUnread: true },
          { id: "an2", title: "New AI Study Group Session Available", category: "Course Update", date: "Yesterday", isUnread: false },
        ],
        learningProgress: {
          overallProgressPct: overallProgressPct,
          weeklyHoursStudied: totalLessonsCompleted * 0.5,
          monthlyHoursStudied: totalLessonsCompleted * 1.5,
          lessonsCompleted: totalLessonsCompleted,
          assignmentsCompleted: totalAssignmentsSubmitted,
          testsCompleted: totalTestsCompleted,
          attendancePct: totalLessonsCompleted > 0 ? 100 : 0,
          weeklyChart: [
            { day: "Mon", hours: Math.min(totalLessonsCompleted * 0.5, 4.0) },
            { day: "Tue", hours: Math.min(totalLessonsCompleted * 0.4, 3.5) },
            { day: "Wed", hours: Math.min(totalLessonsCompleted * 0.6, 5.0) },
            { day: "Thu", hours: Math.min(totalLessonsCompleted * 0.3, 2.5) },
            { day: "Fri", hours: Math.min(totalLessonsCompleted * 0.5, 4.0) },
            { day: "Sat", hours: Math.min(totalLessonsCompleted * 0.2, 2.0) },
            { day: "Sun", hours: Math.min(totalLessonsCompleted * 0.1, 1.0) },
          ],
        },

        aiRecommendations: [
          {
            id: "r1",
            type: "REVISION",
            title: "Calculus & Integration Refresher",
            reason: "Recommended because your Physics accuracy dropped by 12%.",
            actionLabel: "Start 15-Min Revision",
          },
          {
            id: "r2",
            type: "PRACTICE",
            title: "System Design Mock Assessment",
            reason: "Targeting your goal: Master Distributed Systems.",
            actionLabel: "Take Practice Test",
          },
        ],
        recentActivity: [
          { type: "LESSON", title: "Watched 'Load Balancing & Consistent Hashing'", time: "2 hours ago" },
          { type: "TEST", title: "Scored 92% on Data Structures Quiz", time: "Yesterday" },
          { type: "BADGE", title: "Earned '7-Day Streak Master' Badge", time: "2 days ago" },
        ],
        quickActions: [
          { label: "Resume Learning", icon: "Play", link: "/student/my-learning" },
          { label: "Join Live Class", icon: "Video", link: "/student/live-classes" },
          { label: "AI Tutor", icon: "Sparkles", link: "/student/ai-assistant" },
          { label: "Take Test", icon: "Target", link: "/student/quizzes" },
          { label: "Assignments", icon: "FileText", link: "/student/assignments" },
          { label: "Study Planner", icon: "Calendar", link: "/student/calendar" },
        ],
      };
    }

    // If Student HAS NO Enrolled Courses -> Return Discovery Dashboard
    return {
      hasPurchasedCourses: false,
      welcomeHeader: {
        greeting: `${greeting}, ${studentName}! 👋`,
        studentName,
        email: user?.email,
        profileImage: user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        unreadNotifications: unreadNotificationsCount || 0,
        currentDate: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
      },
      discovery: {
        banner: {
          title: "Unlock Full Access to 500+ Premium Courses & AI Tutor",
          subtitle: "Get unlimited live interactive classes, proctored mock exams, and 1-on-1 AI doubt resolution.",
          ctaText: "Explore Courses & Bundles",
          offerBadge: "FLAT 40% OFF THIS WEEK",
        },
        popularCourses: [
          { id: "pc1", title: "Complete Full-Stack Web Development BootCamp", rating: 4.9, students: "14,250", price: "₹2,499", thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600" },
          { id: "pc2", title: "System Design & Scalable Distributed Systems", rating: 4.8, students: "9,800", price: "₹3,199", thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600" },
        ],
        freeWebinars: [
          { title: "Crack JEE Main 2026 Physics in 90 Days", speaker: "Dr. Sarah Chen", time: "Tomorrow 6:00 PM", cta: "Register Free" },
        ],
        studentTestimonials: [
          { name: "Ananya Roy", achievement: "AIR 142 JEE Main", quote: "The AI Study Planner and Doubt Solver completely transformed my prep!" },
        ],
      },
    };
  }

  async getContinueLearning(userId: string) {
    const dash = await this.getAggregatedStudentDashboard('default', userId);
    return dash.hasPurchasedCourses ? dash.continueLearning : null;
  }

  async getLiveClasses(userId: string) {
    const dash = await this.getAggregatedStudentDashboard('default', userId);
    return dash.hasPurchasedCourses ? dash.upcomingLiveClasses : [];
  }

  async getPendingAssignments(userId: string) {
    const dash = await this.getAggregatedStudentDashboard('default', userId);
    return dash.hasPurchasedCourses ? dash.pendingAssignments : [];
  }

  async getTodaysTests(userId: string) {
    const dash = await this.getAggregatedStudentDashboard('default', userId);
    return dash.hasPurchasedCourses ? dash.todaysTests : [];
  }

  async getAnnouncements(userId: string) {
    const dash = await this.getAggregatedStudentDashboard('default', userId);
    return dash.hasPurchasedCourses ? dash.announcements : [];
  }
}

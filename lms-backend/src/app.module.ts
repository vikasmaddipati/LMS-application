import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CourseModule } from './course/course.module';
import { CommunityModule } from './community/community.module';
import { MediaModule } from './media/media.module';
import { LiveClassModule } from './live-class/live-class.module';
import { TestModule } from './test/test.module';
import { NotificationModule } from './notification/notification.module';
import { TenantMiddleware } from './core/tenant/tenant.middleware';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './core/redis/redis.module';
import { UserModule } from './user/user.module';
import { StoreModule } from './store/store.module';
import { PaymentModule } from './payment/payment.module';
import { ExamModule } from './exam/exam.module';
import { QuestionBankModule } from './question-bank/question-bank.module';
import { ProctoringModule } from './proctoring/proctoring.module';
import { ErpModule } from './erp/erp.module';
import { WebsiteBuilderModule } from './website-builder/website-builder.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { TenantModule } from './tenant/tenant.module';
import { GamificationModule } from './gamification/gamification.module';
import { AssignmentModule } from './assignment/assignment.module';
import { AiModule } from './ai/ai.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AttendanceModule } from './attendance/attendance.module';
import { CrmModule } from './crm/crm.module';
import { ZoomModule } from './zoom/zoom.module';
import { ChatModule } from './chat/chat.module';
import { SearchModule } from './search/search.module';
import { WebinarModule } from './webinar/webinar.module';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { MentorshipModule } from './mentorship/mentorship.module';
import { ResourcesModule } from './resources/resources.module';
import { LearningPathModule } from './learning-path/learning-path.module';
import { BookmarkModule } from './bookmark/bookmark.module';
import { AuditModule } from './audit/audit.module';
import { CertificateModule } from './certificate/certificate.module';
import { AnalyticsModule } from './analytics/analytics.module';

import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CertificateModule,
    AnalyticsModule,
    RedisModule,
    UserModule,
    AuthModule,
    CourseModule,
    CommunityModule,
    MediaModule,
    LiveClassModule,
    TestModule,
    NotificationModule,
    StoreModule,
    PaymentModule,
    ExamModule,
    QuestionBankModule,
    ProctoringModule,
    ErpModule,
    WebsiteBuilderModule,
    WhatsappModule,
    TenantModule,
    GamificationModule,
    AssignmentModule,
    AiModule,
    DashboardModule,
    CrmModule,
    AttendanceModule,
    ZoomModule,
    SearchModule,
    ChatModule,
    WebinarModule,
    MentorshipModule,
    ResourcesModule,
    LearningPathModule,
    BookmarkModule,
    AuditModule,
    ScheduleModule.forRoot(),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}

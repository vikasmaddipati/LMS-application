import { Module } from '@nestjs/common';
import { BullModule, Process, Processor } from '@nestjs/bull';
import { type Job } from 'bull';

@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'redis-cache',
        port: 6380,
      },
    }),
    BullModule.registerQueue({ name: 'notifications' }),
  ],
})
export class QueueModule {}

@Processor('notifications')
export class NotificationConsumer {
  @Process('send_email')
  async handleEmailJob(job: Job<{ to: string; subject: string; body: string }>) {
    // Process email sending asynchronously via AWS SES or SendGrid
    console.log(`[BullMQ Worker] Dispatching email to ${job.data.to}`);
  }
}

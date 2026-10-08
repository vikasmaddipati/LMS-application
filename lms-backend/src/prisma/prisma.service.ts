import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { createTenantExtension } from '../core/tenant/tenant.extension';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  public readonly extended: any;

  constructor() {
    super({
      log: ['error', 'warn'],
    });
    this.extended = this.$extends(createTenantExtension());
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log(
        'Database Connected - Prisma client initialized successfully.',
      );
    } catch (err: any) {
      this.logger.error(
        `Database Connection Failed on localhost:3306: ${err.message}`,
        err.stack,
      );
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('Database Disconnected.');
    } catch (err: any) {
      this.logger.error(`Database Disconnect Error: ${err.message}`);
    }
  }
}

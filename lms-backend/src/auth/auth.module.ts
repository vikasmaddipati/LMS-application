import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SmsService } from './sms.service';
import { WhatsAppService } from './whatsapp.service';

import { JWT_SECRET_KEY } from './constants';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: JWT_SECRET_KEY,
      signOptions: { expiresIn: '1d' },
    }),
  ],

  controllers: [AuthController],
  providers: [AuthService, SmsService, WhatsAppService],
  exports: [AuthService, SmsService, WhatsAppService],
})
export class AuthModule {}

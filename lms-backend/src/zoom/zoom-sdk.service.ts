import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class ZoomSdkService {
  private readonly logger = new Logger(ZoomSdkService.name);

  private sdkKey = process.env.ZOOM_SDK_KEY || 'ZOOM_SDK_KEY_ENTERPRISE';
  private sdkSecret =
    process.env.ZOOM_SDK_SECRET || 'ZOOM_SDK_SECRET_ENTERPRISE_KEY_32';

  generateSdkSignature(
    meetingNumber: string,
    role: number = 0,
  ): { signature: string; sdkKey: string; meetingNumber: string } {
    const iat = Math.floor(Date.now() / 1000) - 30;
    const exp = iat + 60 * 60 * 2; // Valid for 2 hours

    const oHeader = { alg: 'HS256', typ: 'JWT' };
    const oPayload = {
      sdkKey: this.sdkKey,
      mn: meetingNumber,
      role: role, // 0 = attendee/student, 1 = host/instructor
      iat: iat,
      exp: exp,
      tokenExp: exp,
    };

    const sHeader = Buffer.from(JSON.stringify(oHeader)).toString('base64url');
    const sPayload = Buffer.from(JSON.stringify(oPayload)).toString(
      'base64url',
    );
    const signature = crypto
      .createHmac('sha256', this.sdkSecret)
      .update(`${sHeader}.${sPayload}`)
      .digest('base64url');

    return {
      signature: `${sHeader}.${sPayload}.${signature}`,
      sdkKey: this.sdkKey,
      meetingNumber,
    };
  }
}

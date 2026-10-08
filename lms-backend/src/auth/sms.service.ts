import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendRealSms(phone: string, otp: string): Promise<boolean> {
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

    // 1. FAST2SMS (INDIA +91 REAL SMS GATEWAY)
    if (process.env.FAST2SMS_API_KEY) {
      try {
        const cleanNumber = formattedPhone
          .replace('+91', '')
          .replace(/[^0-9]/g, '');
        const response = await axios.post(
          'https://www.fast2sms.com/dev/bulkV2',
          {
            variables_values: otp,
            route: 'otp',
            numbers: cleanNumber,
          },
          {
            headers: {
              authorization: process.env.FAST2SMS_API_KEY,
            },
          },
        );
        this.logger.log(
          `[REAL Fast2SMS Gateway] Dispatched to ${cleanNumber}: ${JSON.stringify(response.data)}`,
        );
        return true;
      } catch (err: any) {
        this.logger.error(
          `[Fast2SMS Error] ${err.response?.data?.message || err.message}`,
        );
      }
    }

    // 2. TWILIO GLOBAL SMS GATEWAY
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      try {
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const fromPhone = process.env.TWILIO_PHONE_NUMBER;

        const authHeader =
          'Basic ' +
          Buffer.from(`${accountSid}:${authToken}`).toString('base64');
        const params = new URLSearchParams();
        params.append('To', formattedPhone);
        params.append('From', fromPhone || '');
        params.append(
          'Body',
          `Your LMS Verification Code is ${otp}. Valid for 10 minutes.`,
        );

        await axios.post(
          `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
          params.toString(),
          {
            headers: {
              Authorization: authHeader,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          },
        );
        this.logger.log(
          `[REAL Twilio Gateway] SMS OTP sent to ${formattedPhone}`,
        );
        return true;
      } catch (err: any) {
        this.logger.error(
          `[Twilio Error] ${err.response?.data?.message || err.message}`,
        );
      }
    }

    // 3. META WHATSAPP BUSINESS CLOUD API
    if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      try {
        const cleanNumber = formattedPhone.replace('+', '');
        await axios.post(
          `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            messaging_product: 'whatsapp',
            to: cleanNumber,
            type: 'template',
            template: {
              name: 'otp_verification',
              language: { code: 'en_US' },
              components: [
                {
                  type: 'body',
                  parameters: [{ type: 'text', text: otp }],
                },
                {
                  type: 'button',
                  sub_type: 'url',
                  index: '0',
                  parameters: [{ type: 'text', text: otp }],
                },
              ],
            },
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
              'Content-Type': 'application/json',
            },
          },
        );
        this.logger.log(`[REAL WhatsApp Cloud API] OTP sent to ${cleanNumber}`);
        return true;
      } catch (err: any) {
        this.logger.error(
          `[WhatsApp API Error] ${err.response?.data?.message || err.message}`,
        );
      }
    }

    this.logger.warn(
      `[SMS Service] No active SMS Gateway API key configured in .env. Console log fallback for phone: ${formattedPhone}`,
    );
    return false;
  }
}

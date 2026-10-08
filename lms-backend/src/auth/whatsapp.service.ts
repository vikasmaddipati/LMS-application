import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { SmsService } from './sms.service';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(private readonly smsService: SmsService) {}

  async sendWhatsAppOtp(phone: string, otp: string): Promise<boolean> {
    const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
    const cleanNumber = formattedPhone.replace('+', '');

    const whatsappToken = process.env.WHATSAPP_TOKEN;
    const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (whatsappToken && whatsappPhoneId) {
      try {
        const response = await axios.post(
          `https://graph.facebook.com/v21.0/${whatsappPhoneId}/messages`,
          {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: cleanNumber,
            type: 'text',
            text: {
              body: `Your LMS Verification Code is: ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
            },
          },
          {
            headers: {
              Authorization: `Bearer ${whatsappToken}`,
              'Content-Type': 'application/json',
            },
          },
        );

        this.logger.log(
          `[Meta WhatsApp Cloud API] Dispatched OTP to ${cleanNumber}: ${JSON.stringify(response.data)}`,
        );
        return true;
      } catch (err: any) {
        this.logger.error(
          `[Meta WhatsApp API Error] ${err.response?.data?.error?.message || err.message}. Attempting SMS Fallback...`,
        );
      }
    }

    // Fallback to SMS Gateway (Fast2SMS / Twilio) if Meta WhatsApp API fails or is not configured
    this.logger.log(
      `[WhatsApp -> SMS Fallback] Triggering real SMS dispatch for ${formattedPhone}`,
    );
    return this.smsService.sendRealSms(formattedPhone, otp);
  }
}

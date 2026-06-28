import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as twilio from 'twilio';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);
  private client: twilio.Twilio;

  constructor(private readonly configService: ConfigService) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    if (accountSid && authToken) {
      this.client = twilio(accountSid, authToken);
    }
  }

  async sendWhatsApp(to: string, message: string): Promise<string | null> {
    if (!this.client) {
      this.logger.warn('Twilio no configurado. Mensaje no enviado.');
      return null;
    }

    // Asegurar formato WhatsApp
    const whatsappTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    const whatsappFrom = this.configService.get<string>('TWILIO_WHATSAPP_FROM');

    try {
      const msg = await this.client.messages.create({
        from: whatsappFrom,
        to: whatsappTo,
        body: message,
      });
      this.logger.log(`WhatsApp enviado a ${to}: ${msg.sid}`);
      return msg.sid;
    } catch (error) {
      this.logger.error(`Error enviando WhatsApp a ${to}: ${error.message}`);
      throw error;
    }
  }
}

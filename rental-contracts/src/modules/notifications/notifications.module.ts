import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { MailService } from './mail.service';
import { WhatsAppService } from './whatsapp.service';
import { NotificationLog } from './entities/notification-log.entity';
import { ServicesModule } from '../services/services.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([NotificationLog]),
    ServicesModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, MailService, WhatsAppService],
  exports: [NotificationsService, MailService, WhatsAppService],
})
export class NotificationsModule {}

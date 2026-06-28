import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as dayjs from 'dayjs';
import { NotificationLog } from './entities/notification-log.entity';
import { MailService } from './mail.service';
import { WhatsAppService } from './whatsapp.service';
import { ServicesService } from '../services/services.service';
import { NotificationType, NotificationStatus, AlertTrigger } from '../../common/enums/notification-type.enum';
import { PaymentStatus } from '../../common/enums/service-type.enum';
import { ServiceCharge } from '../services/entities/service-charge.entity';
import { AlertConfig } from '../services/entities/alert-config.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(NotificationLog)
    private readonly logRepository: Repository<NotificationLog>,
    private readonly mailService: MailService,
    private readonly whatsAppService: WhatsAppService,
    private readonly servicesService: ServicesService,
  ) {}

  // Tarea programada: todos los días a las 8am
  @Cron('0 8 * * *')
  async runDailyNotifications() {
    this.logger.log('Ejecutando notificaciones diarias automáticas...');
    await this.checkUpcomingPayments();
    await this.checkOverduePayments();
    await this.servicesService.processOverdueCharges();
  }

  async checkUpcomingPayments() {
    const configs = await this.servicesService.findAllAlertConfigs();
    const activeConfigs = configs.filter(
      (c) => c.isActive && c.trigger === AlertTrigger.PAGO_POR_VENCER,
    );

    for (const config of activeConfigs) {
      const targetDate = dayjs().add(config.daysBeforeDue, 'day').toDate();
      const charges = await this.servicesService.findPendingCharges(config.daysBeforeDue);

      for (const charge of charges) {
        const dueDate = dayjs(charge.dueDate);
        const daysUntilDue = dueDate.diff(dayjs(), 'day');

        if (daysUntilDue <= config.daysBeforeDue && daysUntilDue >= 0) {
          await this.sendChargeNotification(charge, config, AlertTrigger.PAGO_POR_VENCER);
        }
      }
    }
  }

  async checkOverduePayments() {
    const overdueCharges = await this.servicesService.findPendingCharges(0);
    const configs = await this.servicesService.findAllAlertConfigs();
    const overdueConfig = configs.find(
      (c) => c.isActive && c.trigger === AlertTrigger.PAGO_VENCIDO,
    );

    if (!overdueConfig) return;

    for (const charge of overdueCharges) {
      if (dayjs(charge.dueDate).isBefore(dayjs())) {
        await this.sendChargeNotification(charge, overdueConfig, AlertTrigger.PAGO_VENCIDO);
      }
    }
  }

  private buildMessage(template: string, charge: ServiceCharge): string {
    const tenant = charge.contract?.tenant;
    return template
      .replace(/{{nombre}}/g, tenant ? `${tenant.firstName} ${tenant.lastName}` : '')
      .replace(/{{servicio}}/g, charge.serviceType)
      .replace(/{{monto}}/g, `${Number(charge.totalAmount).toFixed(2)}`)
      .replace(/{{fecha}}/g, dayjs(charge.dueDate).format('DD/MM/YYYY'))
      .replace(/{{periodo}}/g, charge.period || '')
      .replace(/{{mora}}/g, `${Number(charge.lateFeeAmount).toFixed(2)}`);
  }

  async sendChargeNotification(
    charge: ServiceCharge,
    config: AlertConfig,
    trigger: AlertTrigger,
  ) {
    const tenant = charge.contract?.tenant;
    if (!tenant) return;

    const sendEmail =
      config.notificationType === NotificationType.EMAIL ||
      config.notificationType === NotificationType.AMBOS;
    const sendWA =
      config.notificationType === NotificationType.WHATSAPP ||
      config.notificationType === NotificationType.AMBOS;

    if (sendEmail && tenant.email) {
      const message = this.buildMessage(config.emailTemplate, charge);
      await this.sendAndLog({
        tenantId: tenant.id,
        contractId: charge.contractId,
        chargeId: charge.id,
        trigger,
        channel: NotificationType.EMAIL,
        recipient: tenant.email,
        message,
        sendFn: () => this.mailService.sendMail(
          tenant.email,
          `Aviso de pago - ${charge.serviceType}`,
          `<p>${message}</p>`,
        ),
      });
    }

    if (sendWA && (tenant.whatsapp || tenant.phone)) {
      const phone = tenant.whatsapp || tenant.phone;
      const message = this.buildMessage(config.whatsappTemplate, charge);
      await this.sendAndLog({
        tenantId: tenant.id,
        contractId: charge.contractId,
        chargeId: charge.id,
        trigger,
        channel: NotificationType.WHATSAPP,
        recipient: phone,
        message,
        sendFn: () => this.whatsAppService.sendWhatsApp(phone, message),
      });
    }
  }

  async sendManualNotification(
    tenantId: string,
    contractId: string,
    channel: NotificationType,
    message: string,
    recipient: string,
  ) {
    if (channel === NotificationType.EMAIL || channel === NotificationType.AMBOS) {
      await this.sendAndLog({
        tenantId,
        contractId,
        trigger: AlertTrigger.PAGO_POR_VENCER,
        channel: NotificationType.EMAIL,
        recipient,
        message,
        sendFn: () => this.mailService.sendMail(recipient, 'Notificación de pago', `<p>${message}</p>`),
      });
    }
    if (channel === NotificationType.WHATSAPP || channel === NotificationType.AMBOS) {
      await this.sendAndLog({
        tenantId,
        contractId,
        trigger: AlertTrigger.PAGO_POR_VENCER,
        channel: NotificationType.WHATSAPP,
        recipient,
        message,
        sendFn: () => this.whatsAppService.sendWhatsApp(recipient, message),
      });
    }
  }

  private async sendAndLog(params: {
    tenantId: string;
    contractId?: string;
    chargeId?: string;
    trigger: AlertTrigger;
    channel: NotificationType;
    recipient: string;
    message: string;
    sendFn: () => Promise<string | null>;
  }) {
    const log = this.logRepository.create({
      tenantId: params.tenantId,
      contractId: params.contractId,
      chargeId: params.chargeId,
      trigger: params.trigger,
      channel: params.channel,
      recipient: params.recipient,
      message: params.message,
      status: NotificationStatus.PENDIENTE,
    });

    try {
      const externalId = await params.sendFn();
      log.status = NotificationStatus.ENVIADO;
      log.externalId = externalId;
    } catch (err) {
      log.status = NotificationStatus.FALLIDO;
      log.errorMessage = err.message;
    }

    await this.logRepository.save(log);
  }

  async getLogs(tenantId?: string, contractId?: string, page = 1, limit = 20) {
    const qb = this.logRepository.createQueryBuilder('nl');
    if (tenantId) qb.andWhere('nl.tenantId = :tenantId', { tenantId });
    if (contractId) qb.andWhere('nl.contractId = :contractId', { contractId });
    qb.orderBy('nl.sentAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}

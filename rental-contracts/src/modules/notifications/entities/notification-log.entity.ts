import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { NotificationType, NotificationStatus, AlertTrigger } from '../../../common/enums/notification-type.enum';

@Entity('notification_logs')
export class NotificationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tenantId: string;

  @Column({ nullable: true })
  contractId: string;

  @Column({ nullable: true })
  chargeId: string;

  @Column({ type: 'enum', enum: AlertTrigger })
  trigger: AlertTrigger;

  @Column({ type: 'enum', enum: NotificationType })
  channel: NotificationType;

  @Column({ type: 'enum', enum: NotificationStatus, default: NotificationStatus.PENDIENTE })
  status: NotificationStatus;

  @Column({ nullable: true })
  recipient: string; // email o teléfono

  @Column({ type: 'text', nullable: true })
  message: string;

  @Column({ nullable: true })
  errorMessage: string;

  @Column({ nullable: true })
  externalId: string; // ID de Twilio o nodemailer

  @CreateDateColumn()
  sentAt: Date;
}

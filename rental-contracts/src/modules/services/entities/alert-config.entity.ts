import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ServiceType } from '../../../common/enums/service-type.enum';
import { NotificationType, AlertTrigger } from '../../../common/enums/notification-type.enum';

@Entity('alert_configs')
export class AlertConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: AlertTrigger })
  trigger: AlertTrigger;

  // Cuántos días antes/después del vencimiento activar
  @Column({ type: 'int', default: 3 })
  daysBeforeDue: number;

  @Column({ type: 'enum', enum: NotificationType, default: NotificationType.AMBOS })
  notificationType: NotificationType;

  @Column({ type: 'text' })
  emailTemplate: string;

  @Column({ type: 'text' })
  whatsappTemplate: string;

  @Column({ default: true })
  isActive: boolean;

  // Para qué tipos de servicio aplica (null = todos)
  @Column({ type: 'jsonb', nullable: true })
  serviceTypes: ServiceType[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ServiceType, PaymentStatus } from '../../../common/enums/service-type.enum';
import { Contract } from '../../contracts/entities/contract.entity';

@Entity('service_charges')
export class ServiceCharge {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Contract, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;

  @Column()
  contractId: string;

  @Column({ type: 'enum', enum: ServiceType })
  serviceType: ServiceType;

  @Column()
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  lateFeeAmount: number; // Monto de mora acumulado

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount: number; // amount + lateFeeAmount

  @Column({ type: 'date' })
  dueDate: Date; // Fecha de vencimiento

  @Column({ type: 'date', nullable: true })
  paidDate: Date;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDIENTE })
  status: PaymentStatus;

  // Para ciclos de lectura (agua/luz)
  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 3 })
  previousReading: number;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 3 })
  currentReading: number;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 4 })
  unitRate: number; // Tarifa por unidad (m³ o kWh)

  @Column({ nullable: true })
  period: string; // Ejemplo: "2024-01"

  @Column({ nullable: true })
  receiptNumber: string;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

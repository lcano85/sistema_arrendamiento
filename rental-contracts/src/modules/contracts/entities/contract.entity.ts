import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ContractStatus } from '../../../common/enums/contract-status.enum';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { Lot } from '../../lots/entities/lot.entity';

// -------------------------------------------------------
// Interfaz de cláusula (almacenada en JSONB)
// -------------------------------------------------------
export interface ContractClause {
  order: number;
  title: string;
  content: string;  // Soporta variables {{variable}}
  isEditable: boolean; // Si puede ser modificada por el admin
  isDefault: boolean;  // Si viene del template base
}

// -------------------------------------------------------
// Entidad principal
// -------------------------------------------------------
@Entity('contracts')
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  contractNumber: string;

  // ---- Relaciones ----
  @ManyToOne(() => Tenant, { eager: false })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column()
  tenantId: string;

  @ManyToOne(() => Lot, { eager: false })
  @JoinColumn({ name: 'lot_id' })
  lot: Lot;

  @Column()
  lotId: string;

  // ---- Arrendador (parametrizable, no fijo) ----
  @Column()
  lessorName: string;           // Ej: BETTY CHUQUILIN CRUZADO

  @Column({ nullable: true })
  lessorDni: string;            // DNI o RUC

  @Column({ nullable: true })
  lessorAddress: string;

  @Column({ nullable: true })
  lessorPhone: string;

  @Column({ nullable: true })
  lessorEmail: string;

  // Administrador designado (cláusula 19 del modelo)
  @Column({ nullable: true })
  adminName: string;            // Ej: LUCIANO ANTONIO CANO CHUQUILIN

  @Column({ nullable: true })
  adminDni: string;

  @Column({ nullable: true })
  adminPhone: string;

  @Column({ nullable: true })
  adminEmail: string;

  // Datos registrales del inmueble (cláusula 1 - antecedentes)
  @Column({ nullable: true })
  registryFile: string;         // Ficha N° 1173378

  @Column({ nullable: true })
  registryPartition: string;    // Partida N° 45248704

  @Column({ nullable: true })
  approvalResolution: string;   // RESOLUCIÓN N° 690-2003-MML-DMDU

  // ---- Condiciones económicas ----
  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyRent: number;

  @Column({ type: 'varchar', default: 'PEN' })
  currency: string;             // PEN o USD

  // Cuenta bancaria para pago de renta
  @Column({ nullable: true })
  bankName: string;             // Ej: Banco de Crédito del Perú

  @Column({ nullable: true })
  bankAccountNumber: string;    // Ej: 193-25333331-0-22

  @Column({ nullable: true })
  bankAccountHolder: string;    // Ej: LUCIANO ANTONIO CANO CHUQUILIN

  @Column({ type: 'int', default: 30 })
  paymentDueDay: number;        // Día del mes (30 según el modelo)

  // ---- Mora ----
  @Column({ type: 'int', default: 30 })
  graceDays: number;            // Días de gracia (30 en el modelo)

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  lateFeePerDay: number;        // Mora por día (S/ 30 en el modelo)

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  lateFeePercentage: number;    // % mensual alternativo

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 30 })
  penaltyPerDay: number;        // Penalidad diaria por no entregar (cláusula 12: $30/día)

  @Column({ type: 'varchar', default: 'PEN' })
  penaltyCurrency: string;      // USD según modelo

  // ---- Garantía ----
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  deposit: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  depositBalance: number;       // Saldo disponible

  // ---- Uso del inmueble ----
  @Column({ nullable: true })
  intendedUse: string;          // Ej: Carpintería o afines (cláusula 4)

  // ---- Renovación ----
  @Column({ type: 'int', default: 3 })
  renewalNoticeDays: number;    // Meses de anticipación para avisar renovación (3 meses)

  // ---- Arbitraje ----
  @Column({ nullable: true })
  arbitrationCenter: string;    // Ej: Arbitra Perú

  // ---- Estado ----
  @Column({ type: 'enum', enum: ContractStatus, default: ContractStatus.BORRADOR })
  status: ContractStatus;

  // ---- Cláusulas (JSONB - dinámicas y editables) ----
  @Column({ type: 'jsonb', default: '[]' })
  clauses: ContractClause[];

  // ---- Ciudad / Lugar de firma ----
  @Column({ nullable: true, default: 'Lima' })
  signingCity: string;

  // ---- Documento generado ----
  @Column({ nullable: true })
  pdfPath: string;

  @Column({ nullable: true, type: 'text' })
  observations: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

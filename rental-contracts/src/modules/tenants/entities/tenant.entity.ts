import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CivilStatus } from '../../../common/enums/civil-status.enum';

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Datos personales
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  dni: string;

  @Column({ type: 'date' })
  birthDate: Date;

  @Column({ type: 'enum', enum: CivilStatus, default: CivilStatus.SOLTERO })
  civilStatus: CivilStatus;

  @Column({ nullable: true })
  occupation: string;

  // Contacto
  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  whatsapp: string;

  // Dirección
  @Column()
  address: string;

  @Column()
  district: string;

  @Column()
  province: string;

  @Column()
  department: string;

  @Column({ nullable: true })
  reference: string;

  // Documentos
  @Column({ nullable: true })
  dniImageFront: string;

  @Column({ nullable: true })
  dniImageBack: string;

  @Column({ nullable: true })
  profilePhoto: string;

  // Estado
  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

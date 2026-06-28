import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { LotStatus } from '../../../common/enums/lot-status.enum';

@Entity('lots')
export class Lot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  // Mapa / Ubicación
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  area: number; // m²

  @Column({ nullable: true })
  mapCoordinates: string; // JSON con lat/lng o coordenadas del polígono

  // Linderos
  @Column({ nullable: true })
  northBoundary: string;

  @Column({ nullable: true })
  southBoundary: string;

  @Column({ nullable: true })
  eastBoundary: string;

  @Column({ nullable: true })
  westBoundary: string;

  // Precios
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rentalPrice: number;

  @Column({ type: 'varchar', default: 'PEN' })
  currency: string;

  // Estado
  @Column({ type: 'enum', enum: LotStatus, default: LotStatus.DISPONIBLE })
  status: LotStatus;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

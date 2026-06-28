import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ContractStatus } from '../../../common/enums/contract-status.enum';
import { Contract } from './contract.entity';

@Entity('contract_history')
export class ContractHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Contract, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;

  @Column()
  contractId: string;

  @Column({ type: 'enum', enum: ContractStatus })
  previousStatus: ContractStatus;

  @Column({ type: 'enum', enum: ContractStatus })
  newStatus: ContractStatus;

  @Column({ nullable: true })
  changedBy: string;

  @Column({ nullable: true })
  reason: string;

  @CreateDateColumn()
  createdAt: Date;
}

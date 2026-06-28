import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities/contract.entity';
import { ContractHistory } from './entities/contract-history.entity';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ContractStatus } from '../../common/enums/contract-status.enum';
import { LotStatus } from '../../common/enums/lot-status.enum';
import { LotsService } from '../lots/lots.service';
import { TenantsService } from '../tenants/tenants.service';
import { ContractTemplateService } from './contract-template.service';

@Injectable()
export class ContractsService {
  constructor(
    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,
    @InjectRepository(ContractHistory)
    private readonly historyRepository: Repository<ContractHistory>,
    private readonly lotsService: LotsService,
    private readonly tenantsService: TenantsService,
    private readonly templateService: ContractTemplateService,
  ) {}

  async create(dto: CreateContractDto): Promise<Contract> {
    const existing = await this.contractRepository.findOne({
      where: { contractNumber: dto.contractNumber },
    });
    if (existing) {
      throw new ConflictException(`El número de contrato ${dto.contractNumber} ya existe`);
    }

    await this.tenantsService.findOne(dto.tenantId);
    const lot = await this.lotsService.findOne(dto.lotId);

    if (lot.status === LotStatus.ARRENDADO) {
      throw new BadRequestException(`El lote ${lot.code} ya está arrendado`);
    }

    // Si no se pasan cláusulas, usar las del template por defecto
    const clauses = dto.clauses?.length
      ? dto.clauses
      : this.templateService.getDefaultClauses();

    const contract = this.contractRepository.create({
      ...dto,
      clauses,
      deposit: dto.deposit || 0,
      depositBalance: dto.deposit || 0,
      status: ContractStatus.BORRADOR,
    });

    return this.contractRepository.save(contract);
  }

  async findAll(
    tenantId?: string,
    lotId?: string,
    status?: ContractStatus,
    page = 1,
    limit = 10,
  ) {
    const qb = this.contractRepository
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.tenant', 'tenant')
      .leftJoinAndSelect('c.lot', 'lot');

    if (tenantId) qb.andWhere('c.tenantId = :tenantId', { tenantId });
    if (lotId) qb.andWhere('c.lotId = :lotId', { lotId });
    if (status) qb.andWhere('c.status = :status', { status });

    qb.orderBy('c.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Contract> {
    const contract = await this.contractRepository.findOne({
      where: { id },
      relations: ['tenant', 'lot'],
    });
    if (!contract) throw new NotFoundException(`Contrato #${id} no encontrado`);
    return contract;
  }

  async update(id: string, dto: UpdateContractDto): Promise<Contract> {
    const contract = await this.findOne(id);
    if (contract.status === ContractStatus.ACTIVO) {
      throw new BadRequestException('No se puede editar un contrato activo. Cancélelo primero.');
    }
    Object.assign(contract, dto);
    return this.contractRepository.save(contract);
  }

  async activate(id: string, userId: string): Promise<Contract> {
    const contract = await this.findOne(id);
    if (contract.status !== ContractStatus.BORRADOR) {
      throw new BadRequestException('Solo contratos en borrador pueden activarse');
    }
    await this.lotsService.updateStatus(contract.lotId, LotStatus.ARRENDADO);
    await this.saveHistory(id, contract.status, ContractStatus.ACTIVO, userId, 'Contrato activado');
    contract.status = ContractStatus.ACTIVO;
    return this.contractRepository.save(contract);
  }

  async cancel(id: string, userId: string, reason: string): Promise<Contract> {
    const contract = await this.findOne(id);
    if (contract.status === ContractStatus.CANCELADO) {
      throw new BadRequestException('El contrato ya está cancelado');
    }
    await this.lotsService.updateStatus(contract.lotId, LotStatus.DISPONIBLE);
    await this.saveHistory(id, contract.status, ContractStatus.CANCELADO, userId, reason);
    contract.status = ContractStatus.CANCELADO;
    return this.contractRepository.save(contract);
  }

  async addClause(
    id: string,
    clause: { order: number; title: string; content: string; isEditable?: boolean; isDefault?: boolean },
  ) {
    const contract = await this.findOne(id);
    const clauses = contract.clauses || [];
    const exists = clauses.find((c) => c.order === clause.order);
    if (exists) throw new BadRequestException(`Ya existe una cláusula con orden ${clause.order}`);
    clauses.push({ isEditable: true, isDefault: false, ...clause });
    clauses.sort((a, b) => a.order - b.order);
    contract.clauses = clauses;
    return this.contractRepository.save(contract);
  }

  async updateClause(id: string, order: number, data: Partial<{ title: string; content: string }>) {
    const contract = await this.findOne(id);
    const idx = (contract.clauses || []).findIndex((c) => c.order === order);
    if (idx === -1) throw new NotFoundException(`Cláusula con orden ${order} no encontrada`);
    const clause = contract.clauses[idx];
    if (!clause.isEditable) throw new BadRequestException('Esta cláusula no es editable');
    contract.clauses[idx] = { ...clause, ...data };
    return this.contractRepository.save(contract);
  }

  async removeClause(id: string, clauseOrder: number) {
    const contract = await this.findOne(id);
    const clause = (contract.clauses || []).find((c) => c.order === clauseOrder);
    if (!clause) throw new NotFoundException(`Cláusula ${clauseOrder} no encontrada`);
    if (!clause.isEditable) throw new BadRequestException('Esta cláusula no puede eliminarse');
    contract.clauses = contract.clauses.filter((c) => c.order !== clauseOrder);
    return this.contractRepository.save(contract);
  }

  async reorderClauses(id: string, orders: { order: number; newOrder: number }[]) {
    const contract = await this.findOne(id);
    for (const { order, newOrder } of orders) {
      const clause = contract.clauses.find((c) => c.order === order);
      if (clause) clause.order = newOrder;
    }
    contract.clauses.sort((a, b) => a.order - b.order);
    return this.contractRepository.save(contract);
  }

  async getDefaultClauses() {
    return this.templateService.getDefaultClauses();
  }

  async deductFromDeposit(id: string, amount: number, reason: string): Promise<Contract> {
    const contract = await this.findOne(id);
    if (Number(contract.depositBalance) < amount) {
      throw new BadRequestException('Saldo de garantía insuficiente');
    }
    contract.depositBalance = Number(contract.depositBalance) - amount;
    return this.contractRepository.save(contract);
  }

  async getHistory(contractId: string) {
    return this.historyRepository.find({
      where: { contractId },
      order: { createdAt: 'DESC' },
    });
  }

  async getTenantContracts(tenantId: string) {
    return this.contractRepository.find({
      where: { tenantId },
      relations: ['lot'],
      order: { createdAt: 'DESC' },
    });
  }

  async setPdfPath(id: string, pdfPath: string): Promise<Contract> {
    const contract = await this.findOne(id);
    contract.pdfPath = pdfPath;
    return this.contractRepository.save(contract);
  }

  private async saveHistory(
    contractId: string,
    from: ContractStatus,
    to: ContractStatus,
    changedBy: string,
    reason: string,
  ) {
    await this.historyRepository.save(
      this.historyRepository.create({
        contractId,
        previousStatus: from,
        newStatus: to,
        changedBy,
        reason,
      }),
    );
  }
}

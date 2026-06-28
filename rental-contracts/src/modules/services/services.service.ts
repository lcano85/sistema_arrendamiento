import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, Between } from 'typeorm';
import { ServiceCharge } from './entities/service-charge.entity';
import { AlertConfig } from './entities/alert-config.entity';
import { CreateServiceChargeDto } from './dto/create-service-charge.dto';
import { CreateAlertConfigDto } from './dto/create-alert-config.dto';
import { PaymentStatus, ServiceType } from '../../common/enums/service-type.enum';
import { ContractsService } from '../contracts/contracts.service';
import * as dayjs from 'dayjs';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(ServiceCharge)
    private readonly chargeRepository: Repository<ServiceCharge>,
    @InjectRepository(AlertConfig)
    private readonly alertConfigRepository: Repository<AlertConfig>,
    private readonly contractsService: ContractsService,
  ) {}

  // ============ CARGOS DE SERVICIO ============

  async createCharge(dto: CreateServiceChargeDto): Promise<ServiceCharge> {
    await this.contractsService.findOne(dto.contractId);

    let amount = dto.amount;
    // Si tiene lectura de medidor, calcular automáticamente
    if (dto.previousReading != null && dto.currentReading != null && dto.unitRate != null) {
      const consumption = dto.currentReading - dto.previousReading;
      if (consumption < 0) throw new BadRequestException('La lectura actual no puede ser menor a la anterior');
      amount = consumption * dto.unitRate;
    }

    const charge = this.chargeRepository.create({
      ...dto,
      amount,
      totalAmount: amount,
      status: PaymentStatus.PENDIENTE,
    });
    return this.chargeRepository.save(charge);
  }

  async findChargesByContract(contractId: string, serviceType?: ServiceType, page = 1, limit = 20) {
    const qb = this.chargeRepository
      .createQueryBuilder('sc')
      .leftJoinAndSelect('sc.contract', 'contract')
      .leftJoinAndSelect('contract.tenant', 'tenant')
      .where('sc.contractId = :contractId', { contractId });

    if (serviceType) qb.andWhere('sc.serviceType = :serviceType', { serviceType });

    qb.orderBy('sc.dueDate', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findPendingCharges(daysAhead = 7) {
    const now = dayjs();
    const futureDate = now.add(daysAhead, 'day').toDate();

    return this.chargeRepository.find({
      where: { status: PaymentStatus.PENDIENTE },
      relations: ['contract', 'contract.tenant'],
      order: { dueDate: 'ASC' },
    });
  }

  async markAsPaid(id: string): Promise<ServiceCharge> {
    const charge = await this.chargeRepository.findOne({ where: { id } });
    if (!charge) throw new NotFoundException(`Cargo #${id} no encontrado`);
    if (charge.status === PaymentStatus.PAGADO) {
      throw new BadRequestException('El cargo ya está pagado');
    }
    charge.status = PaymentStatus.PAGADO;
    charge.paidDate = new Date();
    return this.chargeRepository.save(charge);
  }

  async applyLateFee(id: string): Promise<ServiceCharge> {
    const charge = await this.chargeRepository.findOne({
      where: { id },
      relations: ['contract'],
    });
    if (!charge) throw new NotFoundException(`Cargo #${id} no encontrado`);
    if (charge.status === PaymentStatus.PAGADO) {
      throw new BadRequestException('No se puede aplicar mora a un pago ya realizado');
    }

    const contract = charge.contract;
    let lateFee = 0;
    if (contract.lateFeePercentage > 0) {
      lateFee = Number(charge.amount) * (Number(contract.lateFeePercentage) / 100);
    } else if (contract.lateFeePerDay > 0) {
      // Mora por día × días vencidos
      const daysLate = Math.max(
        0,
        Math.floor((Date.now() - new Date(charge.dueDate).getTime()) / 86400000),
      );
      lateFee = Number(contract.lateFeePerDay) * daysLate;
    }

    charge.lateFeeAmount = lateFee;
    charge.totalAmount = Number(charge.amount) + lateFee;
    charge.status = PaymentStatus.MORA;

    // Descontar de garantía si el saldo lo permite
    if (contract.depositBalance >= charge.totalAmount) {
      await this.contractsService.deductFromDeposit(
        contract.id,
        charge.totalAmount,
        `Mora aplicada a ${charge.serviceType} - ${charge.period || charge.dueDate}`,
      );
      charge.status = PaymentStatus.PAGADO;
      charge.paidDate = new Date();
      charge.notes = (charge.notes || '') + ' | Pagado con garantía';
    }

    return this.chargeRepository.save(charge);
  }

  async processOverdueCharges(): Promise<number> {
    const today = new Date();
    const overdue = await this.chargeRepository.find({
      where: { status: PaymentStatus.PENDIENTE },
      relations: ['contract'],
    });

    let count = 0;
    for (const charge of overdue) {
      const dueDate = dayjs(charge.dueDate);
      const graceDays = charge.contract?.graceDays || 5;
      const graceDueDate = dueDate.add(graceDays, 'day');

      if (dayjs(today).isAfter(graceDueDate)) {
        await this.applyLateFee(charge.id);
        count++;
      }
    }
    return count;
  }

  async getSummaryByContract(contractId: string) {
    const charges = await this.chargeRepository.find({ where: { contractId } });

    const summary = {
      total: charges.length,
      pending: charges.filter((c) => c.status === PaymentStatus.PENDIENTE).length,
      paid: charges.filter((c) => c.status === PaymentStatus.PAGADO).length,
      overdue: charges.filter((c) => c.status === PaymentStatus.VENCIDO || c.status === PaymentStatus.MORA).length,
      totalPending: charges
        .filter((c) => c.status !== PaymentStatus.PAGADO)
        .reduce((sum, c) => sum + Number(c.totalAmount), 0),
    };
    return summary;
  }

  // ============ CONFIGURACIÓN DE ALERTAS ============

  async createAlertConfig(dto: CreateAlertConfigDto): Promise<AlertConfig> {
    const config = this.alertConfigRepository.create(dto);
    return this.alertConfigRepository.save(config);
  }

  async findAllAlertConfigs() {
    return this.alertConfigRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findAlertConfig(id: string): Promise<AlertConfig> {
    const config = await this.alertConfigRepository.findOne({ where: { id } });
    if (!config) throw new NotFoundException(`Configuración #${id} no encontrada`);
    return config;
  }

  async updateAlertConfig(id: string, dto: Partial<CreateAlertConfigDto>): Promise<AlertConfig> {
    const config = await this.findAlertConfig(id);
    Object.assign(config, dto);
    return this.alertConfigRepository.save(config);
  }

  async deleteAlertConfig(id: string): Promise<void> {
    await this.findAlertConfig(id);
    await this.alertConfigRepository.delete(id);
  }
}

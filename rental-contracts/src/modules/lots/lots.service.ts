import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Lot } from './entities/lot.entity';
import { LotPriceHistory } from './entities/lot-price-history.entity';
import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';
import { LotStatus } from '../../common/enums/lot-status.enum';

@Injectable()
export class LotsService {
  constructor(
    @InjectRepository(Lot)
    private readonly lotRepository: Repository<Lot>,
    @InjectRepository(LotPriceHistory)
    private readonly priceHistoryRepository: Repository<LotPriceHistory>,
  ) {}

  async create(dto: CreateLotDto): Promise<Lot> {
    const existing = await this.lotRepository.findOne({ where: { code: dto.code } });
    if (existing) throw new ConflictException(`El código ${dto.code} ya existe`);
    const lot = this.lotRepository.create(dto);
    return this.lotRepository.save(lot);
  }

  async findAll(search?: string, status?: LotStatus, page = 1, limit = 10) {
    const qb = this.lotRepository.createQueryBuilder('lot');
    if (search) {
      qb.where('lot.code ILIKE :s OR lot.name ILIKE :s', { s: `%${search}%` });
    }
    if (status) {
      qb.andWhere('lot.status = :status', { status });
    }
    qb.orderBy('lot.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Lot> {
    const lot = await this.lotRepository.findOne({ where: { id } });
    if (!lot) throw new NotFoundException(`Lote #${id} no encontrado`);
    return lot;
  }

  async update(id: string, dto: UpdateLotDto, userId?: string): Promise<Lot> {
    const lot = await this.findOne(id);

    // Registrar historial si cambia el precio
    if (dto.rentalPrice !== undefined && Number(dto.rentalPrice) !== Number(lot.rentalPrice)) {
      await this.priceHistoryRepository.save(
        this.priceHistoryRepository.create({
          lotId: id,
          previousPrice: lot.rentalPrice,
          newPrice: dto.rentalPrice,
          reason: dto.priceChangeReason || 'Actualización de precio',
          changedBy: userId,
        }),
      );
    }

    Object.assign(lot, dto);
    return this.lotRepository.save(lot);
  }

  async updateStatus(id: string, status: LotStatus): Promise<Lot> {
    const lot = await this.findOne(id);
    lot.status = status;
    return this.lotRepository.save(lot);
  }

  async getPriceHistory(lotId: string) {
    await this.findOne(lotId);
    return this.priceHistoryRepository.find({
      where: { lotId },
      order: { createdAt: 'DESC' },
    });
  }

  async getMapData() {
    return this.lotRepository.find({
      select: ['id', 'code', 'name', 'area', 'mapCoordinates', 'status', 'rentalPrice'],
      order: { code: 'ASC' },
    });
  }
}

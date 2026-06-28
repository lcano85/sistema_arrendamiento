import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Tenant } from './entities/tenant.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  async create(dto: CreateTenantDto): Promise<Tenant> {
    const existing = await this.tenantRepository.findOne({
      where: [{ dni: dto.dni }, { email: dto.email }],
    });
    if (existing) {
      throw new ConflictException('Ya existe un inquilino con ese DNI o email');
    }
    const tenant = this.tenantRepository.create(dto);
    return this.tenantRepository.save(tenant);
  }

  async findAll(search?: string, page = 1, limit = 10) {
    const where = search
      ? [
          { firstName: ILike(`%${search}%`), isActive: true },
          { lastName: ILike(`%${search}%`), isActive: true },
          { dni: ILike(`%${search}%`), isActive: true },
          { email: ILike(`%${search}%`), isActive: true },
        ]
      : { isActive: true };

    const [data, total] = await this.tenantRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) throw new NotFoundException(`Inquilino #${id} no encontrado`);
    return tenant;
  }

  async update(id: string, dto: UpdateTenantDto): Promise<Tenant> {
    const tenant = await this.findOne(id);
    Object.assign(tenant, dto);
    return this.tenantRepository.save(tenant);
  }

  async updateDniImages(id: string, front?: string, back?: string): Promise<Tenant> {
    const tenant = await this.findOne(id);
    if (front) tenant.dniImageFront = front;
    if (back) tenant.dniImageBack = back;
    return this.tenantRepository.save(tenant);
  }

  async updateProfilePhoto(id: string, photo: string): Promise<Tenant> {
    const tenant = await this.findOne(id);
    tenant.profilePhoto = photo;
    return this.tenantRepository.save(tenant);
  }

  async deactivate(id: string): Promise<Tenant> {
    const tenant = await this.findOne(id);
    tenant.isActive = false;
    return this.tenantRepository.save(tenant);
  }

  async getAge(birthDate: Date): Promise<number> {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  }
}

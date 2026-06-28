import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractsController } from './contracts.controller';
import { ContractsService } from './contracts.service';
import { ContractPdfService } from './contract-pdf.service';
import { ContractTemplateService } from './contract-template.service';
import { Contract } from './entities/contract.entity';
import { ContractHistory } from './entities/contract-history.entity';
import { LotsModule } from '../lots/lots.module';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Contract, ContractHistory]),
    LotsModule,
    TenantsModule,
  ],
  controllers: [ContractsController],
  providers: [ContractsService, ContractPdfService, ContractTemplateService],
  exports: [ContractsService],
})
export class ContractsModule {}

import {
  IsString,
  IsUUID,
  IsEnum,
  IsNumber,
  IsDateString,
  IsOptional,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ServiceType } from '../../../common/enums/service-type.enum';

export class CreateServiceChargeDto {
  @ApiProperty({ description: 'UUID del contrato' })
  @IsUUID()
  contractId: string;

  @ApiProperty({ enum: ServiceType, example: ServiceType.AGUA })
  @IsEnum(ServiceType)
  serviceType: ServiceType;

  @ApiProperty({ example: 'Consumo de agua - Enero 2024' })
  @IsString()
  description: string;

  @ApiProperty({ example: 45.50 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ example: '2024-01-31' })
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ example: '2024-01' })
  @IsOptional()
  @IsString()
  period?: string;

  @ApiPropertyOptional({ example: 100.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  previousReading?: number;

  @ApiPropertyOptional({ example: 110.8 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  currentReading?: number;

  @ApiPropertyOptional({ example: 4.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  unitRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  receiptNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

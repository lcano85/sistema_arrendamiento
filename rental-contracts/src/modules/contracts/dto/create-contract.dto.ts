import {
  IsString, IsUUID, IsDateString, IsNumber, IsOptional,
  IsNotEmpty, Min, IsArray, ValidateNested, IsInt,
  IsEmail, IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ContractClauseDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  order: number;

  @ApiProperty({ example: 'DE LA DECLARACIÓN DE BUENA FE DE LAS PARTES' })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'Las partes garantizan que {{arrendador}} y {{arrendatario}} actuarán de buena fe...',
    description: 'Soporta variables: {{arrendador}}, {{arrendatario}}, {{monto_renta}}, {{fecha_inicio}}, {{fecha_fin}}, {{lote}}, {{area}}, {{uso}}, {{banco}}, {{cuenta}}, {{mora_dia}}, {{dias_gracia}}, {{ciudad}}, {{fecha_contrato}}',
  })
  @IsString()
  content: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isEditable?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class CreateContractDto {
  @ApiProperty({ example: 'CON-2026-001' })
  @IsString()
  @IsNotEmpty()
  contractNumber: string;

  @ApiProperty({ description: 'UUID del inquilino (arrendatario)' })
  @IsUUID()
  tenantId: string;

  @ApiProperty({ description: 'UUID del lote' })
  @IsUUID()
  lotId: string;

  // ---- Arrendador ----
  @ApiProperty({ example: 'BETTY CHUQUILIN CRUZADO' })
  @IsString()
  @IsNotEmpty()
  lessorName: string;

  @ApiPropertyOptional({ example: '07272605' })
  @IsOptional()
  @IsString()
  lessorDni?: string;

  @ApiPropertyOptional({ example: 'Av. La Molina Km. 6.5 Manzana B, Lote N° 5, La Molina, Lima' })
  @IsOptional()
  @IsString()
  lessorAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lessorPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  lessorEmail?: string;

  // ---- Administrador designado ----
  @ApiPropertyOptional({ example: 'LUCIANO ANTONIO CANO CHUQUILIN' })
  @IsOptional()
  @IsString()
  adminName?: string;

  @ApiPropertyOptional({ example: '43316348' })
  @IsOptional()
  @IsString()
  adminDni?: string;

  @ApiPropertyOptional({ example: '955587465' })
  @IsOptional()
  @IsString()
  adminPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  adminEmail?: string;

  // ---- Datos registrales ----
  @ApiPropertyOptional({ example: '1173378' })
  @IsOptional()
  @IsString()
  registryFile?: string;

  @ApiPropertyOptional({ example: '45248704' })
  @IsOptional()
  @IsString()
  registryPartition?: string;

  @ApiPropertyOptional({ example: 'RESOLUCIÓN N° 690-2003-MML-DMDU' })
  @IsOptional()
  @IsString()
  approvalResolution?: string;

  // ---- Condiciones económicas ----
  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: 1000, description: 'Renta mensual' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monthlyRent: number;

  @ApiPropertyOptional({ example: 'PEN', default: 'PEN' })
  @IsOptional()
  @IsString()
  currency?: string;

  // ---- Cuenta bancaria ----
  @ApiPropertyOptional({ example: 'Banco de Crédito del Perú' })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiPropertyOptional({ example: '193-25333331-0-22' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiPropertyOptional({ example: 'LUCIANO ANTONIO CANO CHUQUILIN' })
  @IsOptional()
  @IsString()
  bankAccountHolder?: string;

  @ApiPropertyOptional({ example: 30, description: 'Día del mes de vencimiento' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  paymentDueDay?: number;

  // ---- Mora ----
  @ApiPropertyOptional({ example: 30, description: 'Días de gracia antes de mora' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  graceDays?: number;

  @ApiPropertyOptional({ example: 30, description: 'Mora fija por día de atraso (S/ 30)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lateFeePerDay?: number;

  @ApiPropertyOptional({ example: 0, description: 'Porcentaje de mora mensual (alternativo)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lateFeePercentage?: number;

  @ApiPropertyOptional({ example: 30, description: 'Penalidad diaria por no entregar (cláusula 12)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  penaltyPerDay?: number;

  @ApiPropertyOptional({ example: 'USD', default: 'USD' })
  @IsOptional()
  @IsString()
  penaltyCurrency?: string;

  // ---- Garantía ----
  @ApiPropertyOptional({ example: 2000, description: 'Monto de garantía/depósito' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  deposit?: number;

  // ---- Uso del inmueble ----
  @ApiPropertyOptional({ example: 'Carpintería o afines' })
  @IsOptional()
  @IsString()
  intendedUse?: string;

  // ---- Renovación ----
  @ApiPropertyOptional({ example: 3, description: 'Meses de anticipación para avisar renovación' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  renewalNoticeDays?: number;

  // ---- Arbitraje ----
  @ApiPropertyOptional({ example: 'Centro de Arbitraje Popular Arbitra Perú' })
  @IsOptional()
  @IsString()
  arbitrationCenter?: string;

  // ---- Ciudad ----
  @ApiPropertyOptional({ example: 'La Molina, Lima' })
  @IsOptional()
  @IsString()
  signingCity?: string;

  // ---- Cláusulas personalizadas ----
  @ApiPropertyOptional({
    type: [ContractClauseDto],
    description: 'Si se omite, se generan las cláusulas por defecto del modelo',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ContractClauseDto)
  clauses?: ContractClauseDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}

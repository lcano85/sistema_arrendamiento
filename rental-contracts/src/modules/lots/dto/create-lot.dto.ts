import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsNotEmpty,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { LotStatus } from '../../../common/enums/lot-status.enum';

export class CreateLotDto {
  @ApiProperty({ example: 'LOT-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Lote 1 - Sector A' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 250.5, description: 'Área en m²' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  area: number;

  @ApiPropertyOptional({ example: '{"lat":-12.046374,"lng":-77.042793}' })
  @IsOptional()
  @IsString()
  mapCoordinates?: string;

  @ApiPropertyOptional({ example: 'Av. Principal' })
  @IsOptional()
  @IsString()
  northBoundary?: string;

  @ApiPropertyOptional({ example: 'Lote 2' })
  @IsOptional()
  @IsString()
  southBoundary?: string;

  @ApiPropertyOptional({ example: 'Jr. Los Pinos' })
  @IsOptional()
  @IsString()
  eastBoundary?: string;

  @ApiPropertyOptional({ example: 'Área verde' })
  @IsOptional()
  @IsString()
  westBoundary?: string;

  @ApiProperty({ example: 800 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  rentalPrice: number;

  @ApiPropertyOptional({ example: 'PEN', default: 'PEN' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ enum: LotStatus })
  @IsOptional()
  @IsEnum(LotStatus)
  status?: LotStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

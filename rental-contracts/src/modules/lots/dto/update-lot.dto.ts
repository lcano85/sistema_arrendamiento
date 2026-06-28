import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateLotDto } from './create-lot.dto';

export class UpdateLotDto extends PartialType(CreateLotDto) {
  @ApiPropertyOptional({ description: 'Motivo del cambio de precio' })
  @IsOptional()
  @IsString()
  priceChangeReason?: string;
}

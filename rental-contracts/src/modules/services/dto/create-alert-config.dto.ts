import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsArray,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { NotificationType, AlertTrigger } from '../../../common/enums/notification-type.enum';
import { ServiceType } from '../../../common/enums/service-type.enum';

export class CreateAlertConfigDto {
  @ApiProperty({ example: 'Aviso 3 días antes de vencer' })
  @IsString()
  name: string;

  @ApiProperty({ enum: AlertTrigger })
  @IsEnum(AlertTrigger)
  trigger: AlertTrigger;

  @ApiProperty({ example: 3, description: 'Días antes del vencimiento para alertar' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(30)
  daysBeforeDue: number;

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  notificationType: NotificationType;

  @ApiProperty({ example: 'Estimado {{nombre}}, su pago de {{servicio}} por S/ {{monto}} vence el {{fecha}}.' })
  @IsString()
  emailTemplate: string;

  @ApiProperty({ example: 'Hola {{nombre}}, su pago de {{servicio}} por S/ {{monto}} vence el {{fecha}}. Contáctenos.' })
  @IsString()
  whatsappTemplate: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ type: [String], enum: ServiceType })
  @IsOptional()
  @IsArray()
  @IsEnum(ServiceType, { each: true })
  serviceTypes?: ServiceType[];
}

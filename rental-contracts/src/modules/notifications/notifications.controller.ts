import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { NotificationType } from '../../common/enums/notification-type.enum';

class SendManualNotificationDto {
  @ApiProperty()
  @IsString()
  tenantId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contractId?: string;

  @ApiProperty({ enum: NotificationType })
  @IsEnum(NotificationType)
  channel: NotificationType;

  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty({ description: 'Email o teléfono del destinatario' })
  @IsString()
  recipient: string;
}

@ApiTags('Notificaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send-manual')
  @ApiOperation({ summary: 'Enviar notificación manual a un inquilino' })
  sendManual(@Body() dto: SendManualNotificationDto) {
    return this.notificationsService.sendManualNotification(
      dto.tenantId,
      dto.contractId,
      dto.channel,
      dto.message,
      dto.recipient,
    );
  }

  @Post('run-daily')
  @ApiOperation({ summary: 'Ejecutar ciclo de notificaciones diarias manualmente' })
  runDaily() {
    return this.notificationsService.runDailyNotifications();
  }

  @Get('logs')
  @ApiOperation({ summary: 'Historial de notificaciones enviadas' })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'contractId', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getLogs(
    @Query('tenantId') tenantId?: string,
    @Query('contractId') contractId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.notificationsService.getLogs(tenantId, contractId, page, limit);
  }
}

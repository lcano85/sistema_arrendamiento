import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { ServicesService } from './services.service';
import { CreateServiceChargeDto } from './dto/create-service-charge.dto';
import { CreateAlertConfigDto } from './dto/create-alert-config.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ServiceType } from '../../common/enums/service-type.enum';

@ApiTags('Servicios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // -------- Cargos --------

  @Post('charges')
  @ApiOperation({ summary: 'Registrar cargo de servicio (agua, luz, desagüe, alquiler)' })
  createCharge(@Body() dto: CreateServiceChargeDto) {
    return this.servicesService.createCharge(dto);
  }

  @Get('charges/contract/:contractId')
  @ApiOperation({ summary: 'Listar cargos por contrato' })
  @ApiQuery({ name: 'serviceType', required: false, enum: ServiceType })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findByContract(
    @Param('contractId', ParseUUIDPipe) contractId: string,
    @Query('serviceType') serviceType?: ServiceType,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.servicesService.findChargesByContract(contractId, serviceType, page, limit);
  }

  @Get('charges/pending')
  @ApiOperation({ summary: 'Obtener cargos pendientes por vencer' })
  @ApiQuery({ name: 'daysAhead', required: false, type: Number })
  findPending(@Query('daysAhead', new DefaultValuePipe(7), ParseIntPipe) daysAhead: number) {
    return this.servicesService.findPendingCharges(daysAhead);
  }

  @Get('charges/contract/:contractId/summary')
  @ApiOperation({ summary: 'Resumen de cargos del contrato' })
  getSummary(@Param('contractId', ParseUUIDPipe) contractId: string) {
    return this.servicesService.getSummaryByContract(contractId);
  }

  @Patch('charges/:id/pay')
  @ApiOperation({ summary: 'Marcar cargo como pagado' })
  markAsPaid(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicesService.markAsPaid(id);
  }

  @Patch('charges/:id/late-fee')
  @ApiOperation({ summary: 'Aplicar mora manualmente a un cargo vencido' })
  applyLateFee(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicesService.applyLateFee(id);
  }

  @Post('charges/process-overdue')
  @ApiOperation({ summary: 'Procesar todos los cargos vencidos y aplicar moras automáticamente' })
  processOverdue() {
    return this.servicesService.processOverdueCharges();
  }

  // -------- Configuración de Alertas --------

  @Post('alert-configs')
  @ApiOperation({ summary: 'Crear configuración de alerta/notificación' })
  createAlertConfig(@Body() dto: CreateAlertConfigDto) {
    return this.servicesService.createAlertConfig(dto);
  }

  @Get('alert-configs')
  @ApiOperation({ summary: 'Listar configuraciones de alertas' })
  findAllAlertConfigs() {
    return this.servicesService.findAllAlertConfigs();
  }

  @Get('alert-configs/:id')
  @ApiOperation({ summary: 'Obtener configuración de alerta por ID' })
  findAlertConfig(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicesService.findAlertConfig(id);
  }

  @Patch('alert-configs/:id')
  @ApiOperation({ summary: 'Actualizar configuración de alerta' })
  updateAlertConfig(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateAlertConfigDto>,
  ) {
    return this.servicesService.updateAlertConfig(id, dto);
  }

  @Delete('alert-configs/:id')
  @ApiOperation({ summary: 'Eliminar configuración de alerta' })
  deleteAlertConfig(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicesService.deleteAlertConfig(id);
  }
}

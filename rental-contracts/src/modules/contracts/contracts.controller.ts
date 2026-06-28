import {
  Controller, Get, Post, Patch, Delete, Body, Param,
  Query, UseGuards, ParseUUIDPipe, DefaultValuePipe, ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { IsString, IsInt, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { ContractPdfService } from './contract-pdf.service';
import { CreateContractDto, ContractClauseDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ContractStatus } from '../../common/enums/contract-status.enum';

class UpdateClauseDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() content?: string;
}

class ReorderClauseDto {
  @ApiProperty() @Type(() => Number) @IsInt() order: number;
  @ApiProperty() @Type(() => Number) @IsInt() newOrder: number;
}

@ApiTags('Contratos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('contracts')
export class ContractsController {
  constructor(
    private readonly contractsService: ContractsService,
    private readonly contractPdfService: ContractPdfService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear contrato (borrador). Sin cláusulas = usa plantilla del modelo real' })
  create(@Body() dto: CreateContractDto) {
    return this.contractsService.create(dto);
  }

  @Get('default-clauses')
  @ApiOperation({ summary: 'Obtener las 19 cláusulas del template base (modelo de contrato real)' })
  getDefaultClauses() {
    return this.contractsService.getDefaultClauses();
  }

  @Get()
  @ApiOperation({ summary: 'Listar contratos con filtros' })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'lotId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ContractStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('tenantId') tenantId?: string,
    @Query('lotId') lotId?: string,
    @Query('status') status?: ContractStatus,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
  ) {
    return this.contractsService.findAll(tenantId, lotId, status, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle completo del contrato con inquilino y lote' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.contractsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos del contrato (solo en borrador)' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateContractDto) {
    return this.contractsService.update(id, dto);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activar contrato — cambia lote a ARRENDADO' })
  activate(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.contractsService.activate(id, user.id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancelar contrato — libera el lote' })
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @CurrentUser() user: any,
  ) {
    return this.contractsService.cancel(id, user.id, reason);
  }

  // ---- Gestión de cláusulas ----

  @Post(':id/clauses')
  @ApiOperation({ summary: 'Agregar cláusula personalizada al contrato' })
  addClause(@Param('id', ParseUUIDPipe) id: string, @Body() clause: ContractClauseDto) {
    return this.contractsService.addClause(id, clause);
  }

  @Patch(':id/clauses/:order')
  @ApiOperation({ summary: 'Editar título o contenido de una cláusula (solo editables)' })
  updateClause(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('order', ParseIntPipe) order: number,
    @Body() dto: UpdateClauseDto,
  ) {
    return this.contractsService.updateClause(id, order, dto);
  }

  @Delete(':id/clauses/:order')
  @ApiOperation({ summary: 'Eliminar cláusula (solo editables)' })
  removeClause(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('order', ParseIntPipe) order: number,
  ) {
    return this.contractsService.removeClause(id, order);
  }

  @Patch(':id/clauses/reorder')
  @ApiOperation({ summary: 'Reordenar cláusulas' })
  reorderClauses(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ReorderClauseDto[],
  ) {
    return this.contractsService.reorderClauses(id, body);
  }

  // ---- Garantía ----

  @Post(':id/deduct-deposit')
  @ApiOperation({ summary: 'Descontar monto de la garantía (mora u otros)' })
  deductDeposit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('amount') amount: number,
    @Body('reason') reason: string,
  ) {
    return this.contractsService.deductFromDeposit(id, amount, reason);
  }

  // ---- Historial ----

  @Get(':id/history')
  @ApiOperation({ summary: 'Historial de cambios de estado' })
  getHistory(@Param('id', ParseUUIDPipe) id: string) {
    return this.contractsService.getHistory(id);
  }

  // ---- PDF ----

  @Get(':id/generate-pdf')
  @ApiOperation({ summary: 'Generar HTML del contrato listo para imprimir/exportar PDF' })
  generatePdf(@Param('id', ParseUUIDPipe) id: string) {
    return this.contractPdfService.generate(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Patch,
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
import { LotsService } from './lots.service';
import { CreateLotDto } from './dto/create-lot.dto';
import { UpdateLotDto } from './dto/update-lot.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { LotStatus } from '../../common/enums/lot-status.enum';

@ApiTags('Lotes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('lots')
export class LotsController {
  constructor(private readonly lotsService: LotsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo lote' })
  create(@Body() dto: CreateLotDto) {
    return this.lotsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar lotes con filtros y paginación' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'status', required: false, enum: LotStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(
    @Query('search') search?: string,
    @Query('status') status?: LotStatus,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
  ) {
    return this.lotsService.findAll(search, status, page, limit);
  }

  @Get('map')
  @ApiOperation({ summary: 'Obtener datos de todos los lotes para el mapa' })
  getMapData() {
    return this.lotsService.getMapData();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener lote por ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lotsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar lote (registra historial de precio si cambia)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLotDto,
    @CurrentUser() user: any,
  ) {
    return this.lotsService.update(id, dto, user?.id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Cambiar estado del lote' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: LotStatus,
  ) {
    return this.lotsService.updateStatus(id, status);
  }

  @Get(':id/price-history')
  @ApiOperation({ summary: 'Historial de precios de alquiler del lote' })
  getPriceHistory(@Param('id', ParseUUIDPipe) id: string) {
    return this.lotsService.getPriceHistory(id);
  }
}

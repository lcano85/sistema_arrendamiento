import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LotsController } from './lots.controller';
import { LotsService } from './lots.service';
import { Lot } from './entities/lot.entity';
import { LotPriceHistory } from './entities/lot-price-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lot, LotPriceHistory])],
  controllers: [LotsController],
  providers: [LotsService],
  exports: [LotsService],
})
export class LotsModule {}

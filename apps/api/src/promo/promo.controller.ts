import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PromoService } from './promo.service';

@ApiTags('promo')
@Controller('promo')
export class PromoController {
  constructor(private promoService: PromoService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Validate promo code' })
  validate(@Body() body: { code: string }) {
    return this.promoService.validate(body.code);
  }
}

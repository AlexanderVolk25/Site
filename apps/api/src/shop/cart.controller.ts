import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ShopService } from './shop.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('shop/cart')
@Controller('shop/cart')
export class CartController {
  constructor(private shopService: ShopService) {}

  @Post('apply-promo')
  @ApiOperation({ summary: 'Validate and apply promo code' })
  applyPromo(@Body() body: { code: string; productIds: string[] }) {
    return this.shopService.applyPromoCode(body.code, body.productIds);
  }
}

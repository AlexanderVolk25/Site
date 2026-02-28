import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ShopService } from './shop.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('shop/orders')
@Controller('shop/orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private shopService: ShopService) {}

  @Post()
  @ApiOperation({ summary: 'Create an order' })
  createOrder(@CurrentUser() user: any, @Body() dto: CreateOrderDto) {
    return this.shopService.createOrder(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get my orders' })
  getMyOrders(@CurrentUser() user: any) {
    return this.shopService.getUserOrders(user.id);
  }

  @Get(':id')
  getOrder(@CurrentUser() user: any, @Param('id') id: string) {
    return this.shopService.getOrderById(id, user.id);
  }
}

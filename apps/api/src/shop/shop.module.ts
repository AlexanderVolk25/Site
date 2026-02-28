import { Module } from '@nestjs/common';
import { ShopService } from './shop.service';
import { CategoriesController } from './categories.controller';
import { ProductsController } from './products.controller';
import { CartController } from './cart.controller';
import { OrdersController } from './orders.controller';

@Module({
  controllers: [CategoriesController, ProductsController, CartController, OrdersController],
  providers: [ShopService],
  exports: [ShopService],
})
export class ShopModule {}

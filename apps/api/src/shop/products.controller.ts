import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ShopService } from './shop.service';

@ApiTags('shop/products')
@Controller('shop/products')
export class ProductsController {
  constructor(private shopService: ShopService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  findAll(@Query('category') category?: string) {
    return this.shopService.getProducts(category);
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured products' })
  getFeatured() {
    return this.shopService.getFeaturedProducts();
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.shopService.getProductBySlug(slug);
  }
}

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ShopService } from './shop.service';

@ApiTags('shop/categories')
@Controller('shop/categories')
export class CategoriesController {
  constructor(private shopService: ShopService) {}

  @Get()
  @ApiOperation({ summary: 'Get all shop categories' })
  findAll() {
    return this.shopService.getCategories();
  }
}

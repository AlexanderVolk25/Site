import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: [{ productId: 'cuid', quantity: 1 }] })
  @IsArray()
  items: { productId: string; quantity: number }[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  promoCode?: string;
}

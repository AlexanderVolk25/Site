import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class ShopService {
  constructor(private prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.shopCategory.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  }

  async getProducts(categorySlug?: string) {
    const where: any = { active: true };
    if (categorySlug) where.category = { slug: categorySlug };
    return this.prisma.shopProduct.findMany({
      where,
      include: { category: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getProductBySlug(slug: string) {
    const product = await this.prisma.shopProduct.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!product || !product.active) throw new NotFoundException('Product not found');
    return product;
  }

  async getFeaturedProducts() {
    return this.prisma.shopProduct.findMany({
      where: { featured: true, active: true },
      include: { category: true },
    });
  }

  async applyPromoCode(code: string, productIds: string[]) {
    const promo = await this.prisma.promoCode.findUnique({ where: { code } });
    if (!promo || !promo.active) throw new BadRequestException('Invalid promo code');
    if (promo.expiresAt && promo.expiresAt < new Date()) throw new BadRequestException('Promo code expired');
    if (promo.maxUses && promo.usedCount >= promo.maxUses) throw new BadRequestException('Promo code limit reached');
    return promo;
  }

  async createOrder(userId: string, dto: CreateOrderDto) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.shopProduct.findMany({ where: { id: { in: productIds } } });

    let totalAmount = 0;
    for (const item of dto.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new NotFoundException(`Product ${item.productId} not found`);
      totalAmount += product.price * item.quantity;
    }

    let discountAmount = 0;
    let promoCodeId: string | undefined;

    if (dto.promoCode) {
      const promo = await this.applyPromoCode(dto.promoCode, productIds);
      promoCodeId = promo.id;
      if (promo.type === 'PERCENT') {
        discountAmount = (totalAmount * promo.value) / 100;
      } else {
        discountAmount = Math.min(promo.value, totalAmount);
      }
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);

    const order = await this.prisma.order.create({
      data: {
        userId,
        totalAmount,
        discountAmount,
        finalAmount,
        promoCodeId,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: products.find((p) => p.id === item.productId)!.price,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    if (promoCodeId) {
      await this.prisma.promoCode.update({
        where: { id: promoCodeId },
        data: { usedCount: { increment: 1 } },
      });
    }

    return order;
  }

  async getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderById(id: string, userId?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (userId && order.userId !== userId) throw new NotFoundException('Order not found');
    return order;
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PromoService {
  constructor(private prisma: PrismaService) {}

  async validate(code: string) {
    const promo = await this.prisma.promoCode.findUnique({ where: { code } });
    if (!promo || !promo.active) return { valid: false, reason: 'Invalid code' };
    if (promo.expiresAt && promo.expiresAt < new Date()) return { valid: false, reason: 'Expired' };
    if (promo.maxUses && promo.usedCount >= promo.maxUses) return { valid: false, reason: 'Limit reached' };
    return { valid: true, promo };
  }
}

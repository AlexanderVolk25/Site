import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getProfile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        orders: {
          include: { items: { include: { product: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash, twoFactorSecret, linkCode, ...rest } = user as any;
    return rest;
  }

  async getTopByBalance(limit = 10) {
    return this.prisma.user.findMany({
      where: { minecraftUsername: { not: null } },
      orderBy: { balance: 'desc' },
      take: limit,
      select: { id: true, username: true, minecraftUsername: true, balance: true },
    });
  }

  async listAll() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, username: true, role: true, createdAt: true, minecraftUsername: true },
    });
  }
}

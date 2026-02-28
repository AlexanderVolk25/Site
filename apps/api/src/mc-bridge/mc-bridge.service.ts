import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class McBridgeService {
  private readonly logger = new Logger(McBridgeService.name);

  constructor(private prisma: PrismaService) {}

  async linkAccount(code: string, minecraftUuid: string, minecraftUsername: string) {
    const user = await this.prisma.user.findFirst({
      where: { linkCode: code, linkCodeExpiry: { gt: new Date() } },
    });

    if (!user) throw new BadRequestException('Invalid or expired link code');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { minecraftUuid, minecraftUsername, linkCode: null, linkCodeExpiry: null },
    });

    this.logger.log(`Linked ${minecraftUsername} to user ${user.id}`);
    return { success: true, username: user.username };
  }

  async updatePlayerData(minecraftUuid: string, data: {
    balance?: number;
    group?: string;
    playtime?: number;
    kills?: number;
    lastSeen?: Date;
  }) {
    const updateData: any = {};
    if (data.balance !== undefined) updateData.balance = data.balance;
    await this.prisma.user.update({
      where: { minecraftUuid },
      data: updateData,
    });
    return { ok: true };
  }

  async confirmDelivery(orderId: string, success: boolean, log?: string) {
    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryStatus: success ? 'DELIVERED' : 'FAILED',
        deliveryLog: log,
      },
    });
    return { ok: true };
  }
}

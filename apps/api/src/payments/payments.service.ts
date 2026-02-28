import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(private prisma: PrismaService) {}

  async createPayment(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId, status: 'PENDING' },
    });
    if (!order) throw new BadRequestException('Order not found or already paid');

    const idempotenceKey = uuidv4();
    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;
    const webUrl = process.env.WEB_URL || 'http://localhost:3000';

    try {
      const response = await axios.post(
        'https://api.yookassa.ru/v3/payments',
        {
          amount: { value: order.finalAmount.toFixed(2), currency: 'RUB' },
          confirmation: {
            type: 'redirect',
            return_url: `${webUrl}/shop/success?orderId=${orderId}`,
          },
          capture: true,
          description: `Заказ #${orderId}`,
          metadata: { orderId, userId },
        },
        {
          headers: { 'Idempotence-Key': idempotenceKey },
          auth: { username: shopId, password: secretKey },
        },
      );

      await this.prisma.order.update({
        where: { id: orderId },
        data: { paymentId: response.data.id, paymentProvider: 'yookassa' },
      });

      return { confirmationUrl: response.data.confirmation.confirmation_url };
    } catch (err) {
      this.logger.error('YooKassa payment creation failed', err?.response?.data || err.message);
      throw new BadRequestException('Payment creation failed');
    }
  }

  async handleWebhook(body: any, signature: string) {
    // Note: YooKassa webhook signature validation requires their signing key.
    // In production, validate using HMAC-SHA256 with your YooKassa secret key.
    if (body.event === 'payment.succeeded') {
      const paymentId = body.object?.id;
      const order = await this.prisma.order.findFirst({ where: { paymentId } });
      if (!order || order.status !== 'PENDING') return { ok: true };

      await this.prisma.order.update({
        where: { id: order.id },
        data: { status: 'PAID', deliveryStatus: 'PENDING' },
      });

      await this.queueDelivery(order.id);
      this.logger.log(`Payment succeeded for order ${order.id}`);
    }

    return { ok: true };
  }

  async queueDelivery(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } }, user: true },
    });

    if (!order || !order.user?.minecraftUsername) {
      this.logger.warn(`Cannot deliver order ${orderId}: player not linked`);
      return;
    }

    const commands: string[] = [];
    for (const item of order.items) {
      for (let i = 0; i < item.quantity; i++) {
        for (const cmd of item.product.commands) {
          commands.push(cmd.replace('{player}', order.user.minecraftUsername));
        }
      }
    }

    try {
      const bridgeUrl = `http://${process.env.MC_SERVER_HOST || 'localhost'}:${process.env.MC_BRIDGE_PORT || '8080'}`;
      await axios.post(
        `${bridgeUrl}/execute`,
        { commands, orderId: order.id },
        { headers: { 'X-Bridge-Secret': process.env.MC_BRIDGE_SECRET } },
      );
      await this.prisma.order.update({
        where: { id: orderId },
        data: { deliveryStatus: 'DELIVERED', deliveryAttempts: { increment: 1 } },
      });
    } catch (err) {
      this.logger.error(`Delivery failed for order ${orderId}`, err.message);
      await this.prisma.order.update({
        where: { id: orderId },
        data: { deliveryStatus: 'FAILED', deliveryAttempts: { increment: 1 }, deliveryLog: err.message },
      });
    }
  }
}

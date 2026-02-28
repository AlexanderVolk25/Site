import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);

  constructor(private prisma: PrismaService) {}

  async createTicket(userId: string, subject: string, message: string) {
    const ticket = await this.prisma.ticket.create({
      data: { userId, subject, message },
      include: { user: { select: { username: true, email: true } } },
    });

    await this.notifyDiscord(ticket);
    await this.notifyTelegram(ticket);

    return ticket;
  }

  async getUserTickets(userId: string) {
    return this.prisma.ticket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async notifyDiscord(ticket: any) {
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!webhookUrl) return;
    try {
      await axios.post(webhookUrl, {
        embeds: [{
          title: `Новый тикет #${ticket.id}`,
          description: ticket.message,
          fields: [
            { name: 'Пользователь', value: ticket.user?.username || 'Unknown', inline: true },
            { name: 'Тема', value: ticket.subject, inline: true },
          ],
          color: 0x00ff00,
        }],
      });
    } catch (e) {
      this.logger.warn(`Discord notification failed: ${e.message}`);
    }
  }

  private async notifyTelegram(ticket: any) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;
    try {
      await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: chatId,
        text: `🎫 Новый тикет от ${ticket.user?.username}: ${ticket.subject}\n\n${ticket.message}`,
      });
    } catch (e) {
      this.logger.warn(`Telegram notification failed: ${e.message}`);
    }
  }
}

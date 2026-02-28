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

    await this.notifyVk(ticket);
    await this.notifyTelegram(ticket);

    return ticket;
  }

  async getUserTickets(userId: string) {
    return this.prisma.ticket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Sends a ticket notification to the VK admin via VK Bot API.
   * Stores the returned VK message ID so replies can be routed back.
   */
  private async notifyVk(ticket: any): Promise<void> {
    const token = process.env.VK_BOT_TOKEN;
    const adminPeerId = process.env.VK_ADMIN_PEER_ID;
    if (!token || !adminPeerId) return;

    const text =
      `🎫 Тикет #${ticket.id.slice(0, 8)} от ${ticket.user?.username || 'Unknown'}\n` +
      `📌 Тема: ${ticket.subject}\n\n` +
      `💬 ${ticket.message}\n\n` +
      `↩️ Ответьте на это сообщение, чтобы ответить пользователю.`;

    try {
      const response = await axios.get('https://api.vk.com/method/messages.send', {
        params: {
          peer_id: adminPeerId,
          message: text,
          access_token: token,
          v: '5.199',
          random_id: Date.now(),
        },
      });

      const msgId: number | undefined = response.data?.response;
      if (msgId) {
        await this.prisma.ticket.update({
          where: { id: ticket.id },
          data: { vkMessageId: msgId },
        });
      }
    } catch (e) {
      this.logger.warn(`VK notification failed: ${e.message}`);
    }
  }

  /**
   * Processes incoming events from VK Callback API.
   * - Returns the confirmation string on the first verification request.
   * - On message_new: if admin replied to a bot message, saves the reply in the ticket.
   */
  async handleVkCallback(body: any): Promise<string> {
    const expectedGroupId = parseInt(process.env.VK_GROUP_ID || '0', 10);
    const callbackSecret = process.env.VK_CALLBACK_SECRET;
    const confirmationString = process.env.VK_CONFIRMATION_STRING || 'ok';

    // Validate group_id to ignore events from other groups
    if (expectedGroupId && body.group_id !== expectedGroupId) {
      return 'ok';
    }

    // Validate optional secret key
    if (callbackSecret && body.secret !== callbackSecret) {
      return 'ok';
    }

    // VK requests a one-time confirmation string when first saving the webhook URL
    if (body.type === 'confirmation') {
      return confirmationString;
    }

    // Handle admin reply in VK
    if (body.type === 'message_new') {
      const msg = body.object?.message;
      if (!msg?.reply_message) return 'ok';

      // VK sends `id` (message_id) for regular conversations and
      // `conversation_message_id` for community conversations; check both.
      const repliedToId: number | undefined =
        msg.reply_message.id ?? msg.reply_message.conversation_message_id;

      if (!repliedToId) return 'ok';

      const ticket = await this.prisma.ticket.findFirst({
        where: { vkMessageId: repliedToId },
      });

      if (ticket) {
        await this.prisma.ticket.update({
          where: { id: ticket.id },
          data: {
            adminReply: msg.text,
            status: 'IN_PROGRESS',
          },
        });
        this.logger.log(`VK reply saved for ticket ${ticket.id}`);
      }
    }

    return 'ok';
  }

  private async notifyTelegram(ticket: any): Promise<void> {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;
    try {
      await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: chatId,
        text:
          `🎫 Новый тикет от ${ticket.user?.username || 'Unknown'}\n` +
          `📌 ${ticket.subject}\n\n` +
          `💬 ${ticket.message}`,
        parse_mode: 'HTML',
      });
    } catch (e) {
      this.logger.warn(`Telegram notification failed: ${e.message}`);
    }
  }
}

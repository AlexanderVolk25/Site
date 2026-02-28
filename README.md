# MyCraft Server Website

A complete Minecraft server website with auto-donation (RU, rubles) and admin panel, in Minecraft style.

## Features

- 🎮 **Server monitoring** - real-time status, online players, MOTD
- 📰 **News system** - categories, search, SEO
- 🏪 **Shop** - product catalog, cart, promo codes, YooKassa payments
- 👤 **User accounts** - email registration
- ⛏️ **Minecraft integration** - account linking via `/link`, player data sync, auto-delivery
- 🏆 **Top rankings** - balance, kills, playtime
- ⚙️ **Admin panel** - news, shop, orders, users, audit log
- 🎫 **Support tickets** - VK bot + Telegram bot notifications; admin can reply from VK

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | Next.js 15, Tailwind CSS |
| Backend | NestJS, Prisma |
| Database | PostgreSQL |
| Cache | Redis |
| Payments | YooKassa |
| Notifications | VK Bot API, Telegram Bot API |
| Plugin | Java/Paper API |
| Infrastructure | Docker Compose, Nginx |

## Quick Start

📖 **See [SETUP.md](./SETUP.md) for the full step-by-step guide (in Russian).**

```bash
git clone https://github.com/AlexanderVolk25/Site
cd Site
cp .env.example .env
# Edit .env with your settings (see SETUP.md)
cd infra
docker compose up -d
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma db seed
```

The site will be available at:
- **Website**: http://localhost (via Nginx) or http://localhost:3000
- **API Docs**: http://localhost:3001/api/docs

## VK Bot (Support Tickets)

Tickets are sent to VK via the VK Bot API. The admin can reply directly from VK — replies are saved back to the ticket automatically via VK Callback API.

Required env vars:
```env
VK_BOT_TOKEN=          # Community token with messages permission
VK_ADMIN_PEER_ID=      # VK user ID or chat ID to receive notifications
VK_GROUP_ID=           # VK group/community ID (number)
VK_CALLBACK_SECRET=    # Optional secret for Callback API verification
VK_CONFIRMATION_STRING= # Confirmation string from VK Callback API settings
```

Callback webhook URL to register in VK group settings:
```
https://yourdomain.com/api/support/vk-callback
```

## Telegram Bot (Support Tickets)

```env
TELEGRAM_BOT_TOKEN=    # Token from @BotFather
TELEGRAM_CHAT_ID=      # Your chat/group ID
```

## Payment Integration (YooKassa)

1. Register at [yookassa.ru](https://yookassa.ru)
2. Get Shop ID and Secret Key
3. Set webhook URL: `https://yourdomain.com/api/payments/webhook`
4. Add to `.env`: `YOOKASSA_SHOP_ID` and `YOOKASSA_SECRET_KEY`

## Admin Panel

Access at `/admin`. To create the first admin:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

## Project Structure

```
Site/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # NestJS backend
│   └── mc-bridge/    # Paper Minecraft plugin
├── infra/
│   ├── docker-compose.yml
│   └── nginx/
├── docs/
├── SETUP.md          # Full setup guide (Russian)
└── .env.example
```

## License

MIT

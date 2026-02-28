# MyCraft Server Website

A complete Minecraft server website with auto-donation (RU, rubles) and admin panel, in Minecraft style.

## Features

- 🎮 **Server monitoring** - real-time status, online players, MOTD
- 📰 **News system** - categories, search, SEO
- 🏪 **Shop** - product catalog, cart, promo codes, YooKassa payments
- 👤 **User accounts** - email registration, Discord OAuth
- ⛏️ **Minecraft integration** - account linking via `/link`, player data sync, auto-delivery
- 🏆 **Top rankings** - balance, kills, playtime
- ⚙️ **Admin panel** - news, shop, orders, users, audit log
- 🎫 **Support tickets** - Discord/Telegram notifications

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | Next.js 14, Tailwind CSS |
| Backend | NestJS, Prisma |
| Database | PostgreSQL |
| Cache | Redis |
| Payments | YooKassa |
| Plugin | Java/Paper API |
| Infrastructure | Docker Compose, Nginx |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ & pnpm 8+ (for development)
- Java 17+ (for Minecraft plugin)

### 1. Clone & Configure

```bash
git clone https://github.com/AlexanderVolk25/Site
cd Site
cp .env.example .env
# Edit .env with your settings
```

### 2. Required Environment Variables

Edit `.env`:

```env
# Database
POSTGRES_PASSWORD=your-strong-password
DATABASE_URL=postgresql://postgres:your-strong-password@postgres:5432/minecraft_site

# JWT - MUST change in production!
JWT_SECRET=your-very-long-random-secret-key

# Your domain
API_URL=https://yourdomain.com
WEB_URL=https://yourdomain.com

# YooKassa (get from yookassa.ru)
YOOKASSA_SHOP_ID=your-shop-id
YOOKASSA_SECRET_KEY=your-secret-key

# Minecraft Bridge
MC_BRIDGE_SECRET=your-bridge-secret
MC_SERVER_HOST=minecraft-server-ip

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password

# Public frontend vars
NEXT_PUBLIC_SERVER_IP=play.yourdomain.com
NEXT_PUBLIC_API_URL=https://yourdomain.com
NEXT_PUBLIC_DISCORD_URL=https://discord.gg/your-server
```

### 3. Deploy with Docker

```bash
cd infra
docker-compose up -d
```

The site will be available at:
- **Website**: http://localhost:3000
- **API**: http://localhost:3001
- **API Docs**: http://localhost:3001/api/docs
- **Via Nginx**: http://localhost:80

### 4. Seed Demo Data

```bash
docker-compose exec api npx prisma db seed
```

### 5. Install Minecraft Plugin

1. Build the plugin:
```bash
cd apps/mc-bridge
mvn package
```

2. Copy `target/mc-bridge-1.0.0.jar` to your Paper server's `plugins/` folder

3. Configure `plugins/MCBridge/config.yml`:
```yaml
api:
  url: "https://yourdomain.com/api"
  secret: "same-as-MC_BRIDGE_SECRET-in-env"
```

4. Restart your Minecraft server

5. Test: Join the server and run `/link TESTCODE`

## Development

### Install dependencies
```bash
pnpm install
```

### Start development servers
```bash
pnpm dev
```

### Run API only
```bash
cd apps/api
pnpm dev
```

### Database migrations
```bash
cd apps/api
npx prisma migrate dev
npx prisma db seed
```

## Admin Panel

Access admin panel at `/admin`.

Default admin: Set via database - update a user's role to `ADMIN`:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

## Payment Integration (YooKassa)

1. Register at [yookassa.ru](https://yookassa.ru)
2. Get Shop ID and Secret Key
3. Set webhook URL in YooKassa dashboard: `https://yourdomain.com/api/payments/webhook`
4. Add to `.env`: `YOOKASSA_SHOP_ID` and `YOOKASSA_SECRET_KEY`

## Security Notes

- Change ALL secrets in `.env` before production deployment
- Enable HTTPS in `infra/nginx/nginx.conf`
- Use strong passwords for PostgreSQL
- The MC Bridge secret must match between API and plugin config
- Rate limiting is configured in Nginx

## Project Structure

```
minecraft-site/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # NestJS backend
│   └── mc-bridge/    # Paper Minecraft plugin
├── infra/
│   ├── docker-compose.yml
│   └── nginx/
│       └── nginx.conf
├── docs/
└── .env.example
```

## License

MIT

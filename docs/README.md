# MyCraft Server Website - Documentation

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Internet                          │
└──────────────────────┬──────────────────────────────────┘
                       │
                 ┌─────▼─────┐
                 │   Nginx   │ :80/:443
                 └─────┬─────┘
              ┌────────┴────────┐
        ┌─────▼─────┐     ┌────▼────┐
        │  Next.js  │     │ NestJS  │
        │   Web     │     │   API   │
        │  :3000    │     │  :3001  │
        └───────────┘     └────┬────┘
                         ┌─────┴──────┐
                   ┌─────▼────┐  ┌───▼───┐
                   │PostgreSQL│  │ Redis │
                   └──────────┘  └───────┘
                         │
                   ┌─────▼──────────┐
                   │ MC Paper Server│
                   │  + MCBridge    │
                   │    Plugin      │
                   └────────────────┘
```

## API Endpoints

See Swagger docs at `http://localhost:3001/api/docs`

## Modules

- **auth**: Registration, login, Discord OAuth, Minecraft account linking
- **users**: User profiles, top rankings
- **news**: News articles with categories
- **shop**: Products, categories, cart, orders
- **payments**: YooKassa payment processing
- **promo**: Promo code validation
- **mc-bridge**: Minecraft plugin API
- **support**: Support tickets
- **admin**: Admin panel endpoints

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { NewsModule } from './news/news.module';
import { ShopModule } from './shop/shop.module';
import { PaymentsModule } from './payments/payments.module';
import { PromoModule } from './promo/promo.module';
import { McBridgeModule } from './mc-bridge/mc-bridge.module';
import { SupportModule } from './support/support.module';
import { AdminModule } from './admin/admin.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    NewsModule,
    ShopModule,
    PaymentsModule,
    PromoModule,
    McBridgeModule,
    SupportModule,
    AdminModule,
  ],
})
export class AppModule {}

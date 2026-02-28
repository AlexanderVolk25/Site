import { Module } from '@nestjs/common';
import { McBridgeController } from './mc-bridge.controller';
import { McBridgeService } from './mc-bridge.service';

@Module({
  controllers: [McBridgeController],
  providers: [McBridgeService],
})
export class McBridgeModule {}

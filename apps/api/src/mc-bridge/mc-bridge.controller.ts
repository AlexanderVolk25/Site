import { Controller, Post, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { McBridgeService } from './mc-bridge.service';

@ApiTags('mc-bridge')
@Controller('mc-bridge')
export class McBridgeController {
  constructor(private mcBridgeService: McBridgeService) {}

  private validateSecret(secret: string) {
    if (secret !== process.env.MC_BRIDGE_SECRET) {
      throw new UnauthorizedException('Invalid bridge secret');
    }
  }

  @Post('link')
  @ApiOperation({ summary: 'Link Minecraft account (called from plugin)' })
  linkAccount(
    @Headers('x-bridge-secret') secret: string,
    @Body() body: { code: string; uuid: string; username: string },
  ) {
    this.validateSecret(secret);
    return this.mcBridgeService.linkAccount(body.code, body.uuid, body.username);
  }

  @Post('player-data')
  @ApiOperation({ summary: 'Update player data from plugin' })
  updatePlayerData(
    @Headers('x-bridge-secret') secret: string,
    @Body() body: { uuid: string; balance?: number; group?: string; playtime?: number; kills?: number },
  ) {
    this.validateSecret(secret);
    return this.mcBridgeService.updatePlayerData(body.uuid, body);
  }

  @Post('delivery-confirm')
  @ApiOperation({ summary: 'Confirm order delivery from plugin' })
  confirmDelivery(
    @Headers('x-bridge-secret') secret: string,
    @Body() body: { orderId: string; success: boolean; log?: string },
  ) {
    this.validateSecret(secret);
    return this.mcBridgeService.confirmDelivery(body.orderId, body.success, body.log);
  }
}

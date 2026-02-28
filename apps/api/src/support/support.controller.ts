import { Controller, Post, Get, Body, Header, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupportService } from './support.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('support')
@Controller('support')
export class SupportController {
  constructor(private supportService: SupportService) {}

  @Post('tickets')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create support ticket' })
  createTicket(
    @CurrentUser() user: any,
    @Body() body: { subject: string; message: string },
  ) {
    return this.supportService.createTicket(user.id, body.subject, body.message);
  }

  @Get('tickets')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my tickets' })
  getMyTickets(@CurrentUser() user: any) {
    return this.supportService.getUserTickets(user.id);
  }

  /**
   * VK Callback API webhook endpoint.
   * Must be publicly accessible. VK sends a POST on every group event.
   * On first setup VK sends {"type":"confirmation"} — responds with the
   * confirmation string from VK_CONFIRMATION_STRING env var.
   * VK requires a plain-text response body (not JSON).
   */
  @Post('vk-callback')
  @Header('Content-Type', 'text/plain')
  @ApiOperation({ summary: 'VK Callback API webhook (no auth)' })
  vkCallback(@Body() body: any) {
    return this.supportService.handleVkCallback(body);
  }
}

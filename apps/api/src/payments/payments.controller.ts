import { Controller, Post, Body, Headers, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create YooKassa payment for order' })
  createPayment(@Param('orderId') orderId: string, @CurrentUser() user: any) {
    return this.paymentsService.createPayment(orderId, user.id);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'YooKassa webhook' })
  handleWebhook(@Body() body: any, @Headers('x-signature') signature: string) {
    return this.paymentsService.handleWebhook(body, signature);
  }
}

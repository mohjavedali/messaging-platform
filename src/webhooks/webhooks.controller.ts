import { Body, Controller, Post } from '@nestjs/common';

import { ProviderWebhookDto } from './dto/provider-webhook.dto.js';
import { WebhooksService } from './webhooks.service.js';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('provider')
  async processProviderWebhook(@Body() dto: ProviderWebhookDto) {
    return this.webhooksService.processWebhook(dto);
  }

  @Post()
  async processWebhook(@Body() dto: ProviderWebhookDto) {
    return this.webhooksService.processWebhook(dto);
  }
}

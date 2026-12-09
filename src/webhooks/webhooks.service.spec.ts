import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { WebhooksService } from './webhooks.service.js';
import { WebhookEvent } from './entities/webhook-event.entity.js';
import { Message } from '../messages/entities/message.entity.js';

describe('WebhooksService', () => {
  let service: WebhooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebhooksService,
        { provide: DataSource, useValue: {} },
        { provide: getRepositoryToken(WebhookEvent), useValue: {} },
        { provide: getRepositoryToken(Message), useValue: {} },
      ],
    }).compile();

    service = module.get<WebhooksService>(WebhooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

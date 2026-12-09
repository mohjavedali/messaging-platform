
import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import {
    DataSource,
    Repository,
} from 'typeorm';

import { WebhookEvent } from './entities/webhook-event.entity.js';
import { Message } from '../messages/entities/message.entity.js';
import { ProviderWebhookDto } from './dto/provider-webhook.dto.js';

@Injectable()
export class WebhooksService {
    constructor(
        private readonly dataSource: DataSource,

        @InjectRepository(WebhookEvent)
        private readonly eventRepository: Repository<WebhookEvent>,

        @InjectRepository(Message)
        private readonly messageRepository: Repository<Message>,
    ) { }


    private canTransition(
        currentStatus: string,
        nextStatus: string,
    ): boolean {
        const transitions: Record<string, string[]> = {
            QUEUED: ['SENT', 'DELIVERED', 'READ', 'FAILED'],
            SENT: ['DELIVERED', 'READ', 'FAILED'],
            DELIVERED: ['READ'],
            READ: [],
            FAILED: [],
        };

        return transitions[currentStatus]?.includes(nextStatus) ?? false;
    }



    async processWebhook(dto: ProviderWebhookDto) {
        return this.dataSource.transaction(async (manager) => {
            const messageRepo = manager.getRepository(Message);
            const eventRepo = manager.getRepository(WebhookEvent);

            // 1. Lock message row
            const message = await messageRepo.findOne({
                where: { id: dto.messageId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!message) {
                throw new NotFoundException('Message not found');
            }

            // 2. Insert event with unique eventId
            const insertResult = await manager
                .createQueryBuilder()
                .insert()
                .into(WebhookEvent)
                .values({
                    eventId: dto.eventId,
                    messageId: dto.messageId,
                    status: dto.status,
                    occurredAt: new Date(dto.occurredAt),
                })
                .orIgnore()
                .returning(['id'])
                .execute();

            // 3. Duplicate event
            if (insertResult.identifiers.length === 0) {
                return {
                    duplicate: true,
                    message: 'Event already processed',
                    currentStatus: message.status,
                };
            }

            const occurredAt = new Date(dto.occurredAt);

            // 4. Ignore older or equal timestamp events
            if (
                message.statusUpdatedAt && occurredAt <= message.statusUpdatedAt
            ) {
                await eventRepo.update(
                    { eventId: dto.eventId },
                    { processedAt: new Date() },
                );

                return {
                    duplicate: false,
                    applied: false,
                    reason: 'Out-of-order event ignored',
                    currentStatus: message.status,
                };
            }

            // 5. Check transition rules
            if (!this.canTransition(message.status, dto.status)) {
                await eventRepo.update(
                    { eventId: dto.eventId },
                    { processedAt: new Date() },
                );

                return {
                    duplicate: false,
                    applied: false,
                    reason: 'Invalid status transition',
                    currentStatus: message.status,
                };
            }

            // 6. Apply new status
            message.status = dto.status;
            message.statusUpdatedAt = occurredAt;

            switch (dto.status) {
                case 'SENT':
                    message.sentAt = occurredAt;
                    break;

                case 'DELIVERED':
                    message.deliveredAt = occurredAt;
                    break;

                case 'READ':
                    message.readAt = occurredAt;
                    break;

                case 'FAILED':
                    message.failedAt = occurredAt;
                    break;
            }

            await messageRepo.save(message);

            // 7. Mark event processed
            await eventRepo.update(
                { eventId: dto.eventId },
                { processedAt: new Date() },
            );

            return {
                duplicate: false,
                applied: true,
                message: 'Message status updated successfully',
                currentStatus: message.status,
            };
        });
    }

}

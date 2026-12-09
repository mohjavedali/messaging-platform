
import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Message } from './entities/message.entity.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { MessageStatus } from '../common/enums/message-status.enum.js';
import { GetMessagesDto } from './dto/get-messages.dto.js';
import { encodeCursor, decodeCursor } from '../common/utils/cursor.util.js';


@Injectable()
export class MessagesService {
    constructor(
        @InjectRepository(Message)
        private readonly messageRepository: Repository<Message>,
    ) { }

    async create(
        tenantId: string,
        dto: CreateMessageDto,
    ): Promise<Message> {
        if (dto.tenantId !== tenantId) {
            throw new BadRequestException(
                'Tenant ID does not match authenticated tenant',
            );
        }

        const message = this.messageRepository.create({
            tenantId,
            conversationId: dto.conversationId,
            to: dto.to,
            text: dto.text,
            status: MessageStatus.QUEUED,
        });

        return this.messageRepository.save(message);
    }


    async getConversationMessages(
        tenantId: string,
        conversationId: string,
        query: GetMessagesDto,
    ) {
        const limit = query.limit ?? 20;

        let cursor: { createdAt: string; id: string } | undefined;

        if (query.cursor) {
            try {
                cursor = decodeCursor(query.cursor);
            } catch {
                throw new BadRequestException(
                    'Invalid pagination cursor',
                );
            }
        }

        const qb = this.messageRepository
            .createQueryBuilder('message')
            .where('message.tenantId = :tenantId', {
                tenantId,
            })
            .andWhere(
                'message.conversationId = :conversationId',
                { conversationId },
            );

        if (cursor) {
            qb.andWhere(
                `(
        message.createdAt > :createdAt
        OR (
          message.createdAt = :createdAt
          AND message.id > :id
        )
      )`,
                {
                    createdAt: cursor.createdAt,
                    id: cursor.id,
                },
            );
        }

        const messages = await qb
            .orderBy('message.createdAt', 'ASC')
            .addOrderBy('message.id', 'ASC')
            .take(limit + 1)
            .getMany();

        const hasMore = messages.length > limit;

        const result = messages.slice(0, limit);

        const lastMessage = result[result.length - 1];

        const nextCursor =
            hasMore && lastMessage
                ? encodeCursor({
                    createdAt: lastMessage.createdAt.toISOString(),
                    id: lastMessage.id,
                })
                : null;

        return {
            data: result,
            pagination: {
                limit,
                hasMore,
                nextCursor,
            },
        };
    }



    async getMessageById(
        tenantId: string,
        messageId: string,
    ) {
        const message = await this.messageRepository.findOne({
            where: {
                id: messageId,
                tenantId: tenantId,
            },
        });

        if (!message) {
            throw new NotFoundException(
                'Message not found',
            );
        }

        return {
            id: message.id,
            tenantId: message.tenantId,
            conversationId: message.conversationId,
            to: message.to,
            text: message.text,
            status: message.status,

            timestamps: {
                createdAt: message.createdAt,
                updatedAt: message.updatedAt,
                sentAt: message.sentAt,
                deliveredAt: message.deliveredAt,
                readAt: message.readAt,
                failedAt: message.failedAt,
            },
        };
    }


}

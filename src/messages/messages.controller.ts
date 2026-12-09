
import {
    Controller,
    Post,
    Body,
    Headers,
    BadRequestException,
} from '@nestjs/common';

import { MessagesService } from './messages.service.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import {
    Get,
    Param,
    Query,
} from '@nestjs/common';

import { GetMessagesDto } from './dto/get-messages.dto.js';

@Controller('messages')
export class MessagesController {
    constructor(
        private readonly messagesService: MessagesService,
    ) { }

    @Post()
    async create(
        @Headers('x-tenant-id') tenantId: string,
        @Body() dto: CreateMessageDto,
    ) {
        if (!tenantId) {
            throw new BadRequestException(
                'x-tenant-id header is required',
            );
        }

        const message = await this.messagesService.create(
            tenantId,
            dto,
        );

        return {
            success: true,
            message: 'Message created successfully',
            data: message,
        };
    }


    @Get(':messageId')
    async getMessageById(
        @Headers('x-tenant-id') tenantId: string,
        @Param('messageId') messageId: string,
    ) {
        if (!tenantId) {
            throw new BadRequestException(
                'x-tenant-id header is required',
            );
        }

        const data = await this.messagesService.getMessageById(
            tenantId,
            messageId,
        );

        return {
            success: true,
            data,
        };
    }



    @Get('/conversations/:conversationId/messages')
    async getConversationMessages(
        @Headers('x-tenant-id') tenantId: string,
        @Param('conversationId') conversationId: string,
        @Query() query: GetMessagesDto,
    ) {
        if (!tenantId) {
            throw new BadRequestException(
                'x-tenant-id header is required',
            );
        }

        const result =
            await this.messagesService.getConversationMessages(
                tenantId,
                conversationId,
                query,
            );

        return {
            success: true,
            ...result,
        };
    }

}

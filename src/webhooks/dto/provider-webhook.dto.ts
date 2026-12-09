
import {
    IsNotEmpty,
    IsString,
    IsEnum,
    IsDateString,
    MaxLength,
    IsUUID,
} from 'class-validator';

import { MessageStatus } from '../../common/enums/message-status.enum.js';

export class ProviderWebhookDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    eventId: string;

    @IsUUID()
    messageId: string;

    @IsEnum([
        MessageStatus.SENT,
        MessageStatus.DELIVERED,
        MessageStatus.READ,
        MessageStatus.FAILED,
    ])
    status: MessageStatus;

    @IsDateString()
    occurredAt: string;
}

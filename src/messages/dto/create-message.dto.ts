
import {
    IsNotEmpty,
    IsString,
    MaxLength,
    Matches,
} from 'class-validator';

export class CreateMessageDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    tenantId: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    conversationId: string;

    @IsString()
    @IsNotEmpty()
    @Matches(/^\+[1-9]\d{7,14}$/, {
        message: 'Invalid recipient phone number',
    })
    to: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(4096)
    text: string;
}

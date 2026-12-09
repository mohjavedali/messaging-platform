import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

import { MessageStatus } from '../../common/enums/message-status.enum.js';

@Entity('messages')
@Index(['tenantId', 'conversationId', 'createdAt', 'id'])
export class Message {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'tenant_id', length: 100 })
    tenantId: string;

    @Column({ name: 'conversation_id', length: 100 })
    conversationId: string;

    @Column({ name: 'recipient', length: 20 })
    to: string;

    @Column({ type: 'text' })
    text: string;

    @Column({
        type: 'enum',
        enum: MessageStatus,
        default: MessageStatus.QUEUED,
    })
    status: MessageStatus;

    @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
    sentAt: Date | null;

    @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
    deliveredAt: Date | null;

    @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
    readAt: Date | null;

    @Column({ name: 'failed_at', type: 'timestamptz', nullable: true })
    failedAt: Date | null;

    @Column({ name: 'status_updated_at', type: 'timestamptz', nullable: true })
    statusUpdatedAt: Date | null;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}

export interface MessageCursor {
    createdAt: string;
    id: string;
}

export function encodeCursor(
    cursor: MessageCursor,
): string {
    return Buffer.from(
        JSON.stringify(cursor),
    ).toString('base64url');
}

export function decodeCursor(
    cursor: string,
): MessageCursor {
    try {
        const decoded = Buffer.from(
            cursor,
            'base64url',
        ).toString('utf8');

        const parsed = JSON.parse(decoded);

        if (
            typeof parsed.createdAt !== 'string' ||
            typeof parsed.id !== 'string' ||
            !Number.isFinite(Date.parse(parsed.createdAt)) ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(parsed.id)
        ) {
            throw new Error('Invalid cursor');
        }

        return parsed;
    } catch {
        throw new Error('Invalid pagination cursor');
    }
}

import {
    Injectable,
    ServiceUnavailableException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
    constructor(
        private readonly dataSource: DataSource,
    ) { }

    async check() {
        const database = this.dataSource.isInitialized;

        if (!database) {
            throw new ServiceUnavailableException(
                'Database unavailable',
            );
        }

        try {
            await this.dataSource.query('SELECT 1');

            return {
                status: 'ok',
                timestamp: new Date().toISOString(),
                services: {
                    database: 'connected',
                },
            };
        } catch {
            throw new ServiceUnavailableException(
                'Database connectivity check failed',
            );
        }
    }
}
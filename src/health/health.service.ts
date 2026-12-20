import {
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDB } from '../database/database.module.js';

export interface HealthCheckResult {
  status: 'ok';
  database: 'up';
  timestamp: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(@Inject(DRIZZLE_DB) private readonly db: DrizzleDB) {}

  async check(): Promise<HealthCheckResult> {
    const timestamp = new Date().toISOString();

    try {
      await this.db.execute(sql`SELECT 1`);
      return {
        status: 'ok',
        database: 'up',
        timestamp,
      };
    } catch (error) {
      this.logger.error(
        'Database health check failed',
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'down',
        timestamp,
      });
    }
  }
}

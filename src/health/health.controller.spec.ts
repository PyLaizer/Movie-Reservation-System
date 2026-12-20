import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { DRIZZLE_DB } from '../database/database.module.js';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  let controller: HealthController;
  let mockExecute: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    mockExecute = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        {
          provide: DRIZZLE_DB,
          useValue: {
            execute: mockExecute,
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should return ok when database is reachable', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });

    const result = await controller.check();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('up');
    expect(result.timestamp).toBeDefined();
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it('should throw ServiceUnavailableException when database is unreachable', async () => {
    mockExecute.mockRejectedValueOnce(new Error('Connection refused'));

    await expect(controller.check()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});

import { BadRequestException } from '@nestjs/common';
import { EntryMethod, SessionStatus } from '@prisma/client';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { ActivitiesService } from './activities.service.js';

describe('ActivitiesService (DH-16 & DH-22)', () => {
  let service: ActivitiesService;
  const mockPrisma = {
    screenActivity: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ActivitiesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = moduleRef.get(ActivitiesService);
  });

  it('creates a MANUAL activity with COMPLETED status, paused_seconds=0, and duration_seconds computed', async () => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    mockPrisma.screenActivity.create.mockResolvedValue({
      id_activity: 'act-1',
      id_user: 'user-1',
      entry_method: EntryMethod.MANUAL,
      session_status: SessionStatus.COMPLETED,
      category: 'BELAJAR_KERJA',
      device: 'DESKTOP_PC',
      activity_date: new Date(`${todayStr}T00:00:00.000Z`),
      started_at: null,
      ended_at: null,
      paused_at: null,
      last_heartbeat_at: null,
      paused_seconds: 0,
      duration_seconds: 5400,
      notes: 'Belajar NestJS',
      created_at: new Date(),
      updated_at: new Date(),
      physical_comfort_checkin: null,
      _count: { break_reminders: 0 },
    });

    const result = await service.createManual('user-1', {
      category: 'BELAJAR_KERJA',
      device: 'DESKTOP_PC',
      durationHours: 1,
      durationMinutes: 30,
      activityDate: todayStr,
      notes: '  Belajar NestJS  ',
    });

    expect(mockPrisma.screenActivity.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          id_user: 'user-1',
          entry_method: EntryMethod.MANUAL,
          session_status: SessionStatus.COMPLETED,
          paused_seconds: 0,
          duration_seconds: 5400,
          notes: 'Belajar NestJS',
        }),
      }),
    );
    expect(result.durationSeconds).toBe(5400);
    expect(result.entryMethod).toBe('MANUAL');
  });

  it('rejects manual activity with 0 total duration', async () => {
    await expect(
      service.createManual('user-1', {
        category: 'HIBURAN',
        device: 'LAPTOP',
        durationHours: 0,
        durationMinutes: 0,
        activityDate: '2026-12-28',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects manual activity with future date', async () => {
    await expect(
      service.createManual('user-1', {
        category: 'HIBURAN',
        device: 'LAPTOP',
        durationHours: 0,
        durationMinutes: 30,
        activityDate: '2099-01-01',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('lists unified activities with user isolation, search label match, filters, and pagination meta', async () => {
    mockPrisma.$transaction.mockResolvedValue([[], 0]);

    const res = await service.listActivities('user-1', {
      search: 'Desktop',
      category: 'BELAJAR_KERJA',
      device: 'DESKTOP_PC',
      startDate: '2026-12-01',
      endDate: '2026-12-30',
      sortBy: 'duration_seconds',
      sortOrder: 'desc',
      page: 2,
      limit: 10,
    });

    expect(mockPrisma.screenActivity.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id_user: 'user-1',
          session_status: SessionStatus.COMPLETED,
          category: 'BELAJAR_KERJA',
          device: 'DESKTOP_PC',
          OR: expect.arrayContaining([
            { device: { in: ['DESKTOP_PC'] } },
          ]),
        }),
        skip: 10,
        take: 10,
      }),
    );
    expect(res.meta).toEqual({
      total: 0,
      page: 2,
      limit: 10,
      totalPages: 1,
    });
  });
});

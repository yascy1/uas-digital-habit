import {
  EntryMethod,
  ReminderResponseStatus,
  ReminderType,
  SessionStatus,
} from '@prisma/client';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { DashboardService } from './dashboard.service.js';

describe('DashboardService (DH-27)', () => {
  let service: DashboardService;
  const mockPrisma = {
    screenActivity: {
      findMany: vi.fn(),
      aggregate: vi.fn(),
      findFirst: vi.fn(),
    },
    userPreference: {
      findUnique: vi.fn(),
    },
    ergonomicAssessment: {
      findFirst: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = moduleRef.get(DashboardService);
  });

  it('handles 0 activities cleanly without division-by-zero and with unmet thresholds', async () => {
    mockPrisma.screenActivity.findMany.mockResolvedValue([]);
    mockPrisma.screenActivity.aggregate.mockResolvedValue({
      _sum: { duration_seconds: null },
      _count: { _all: 0 },
    });
    mockPrisma.screenActivity.findFirst.mockResolvedValue(null);
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      daily_target_enabled: false,
      daily_target_minutes: null,
      eye_reminder_enabled: true,
      eye_reminder_interval_min: 20,
      stretch_reminder_enabled: true,
      stretch_reminder_interval_min: 45,
      snooze_duration_min: 5,
      sound_enabled: true,
    });
    mockPrisma.ergonomicAssessment.findFirst.mockResolvedValue(null);

    const res = await service.getSummary('user-1', {
      period: 'daily',
      date: '2026-12-30',
    });

    expect(res.kpi.totalDurationSeconds).toBe(0);
    expect(res.kpi.totalActivities).toBe(0);
    expect(res.kpi.avgDurationPerActiveDaySeconds).toBe(0);
    expect(res.kpi.avgDurationPerActivitySeconds).toBe(0);
    expect(res.kpi.target.enabled).toBe(false);
    expect(res.kpi.target.percentUsed).toBeNull();
    expect(res.insights.thresholds.sessions.met).toBe(false);
    expect(res.insights.items).toHaveLength(0);
    expect(res.supporting.comfortCheckins.coveragePercent).toBe(0);
  });

  it('aggregates MANUAL + TIMER activities, separates unplotted manual on daily chart, and evaluates thresholds', async () => {
    mockPrisma.screenActivity.findMany.mockResolvedValue([
      {
        id_activity: 'a1',
        entry_method: EntryMethod.TIMER,
        session_status: SessionStatus.COMPLETED,
        category: 'BELAJAR_KERJA',
        device: 'LAPTOP',
        activity_date: new Date('2026-12-30T00:00:00.000Z'),
        started_at: new Date('2026-12-30T01:00:00.000Z'),
        ended_at: new Date('2026-12-30T02:00:00.000Z'),
        paused_seconds: 0,
        duration_seconds: 3600,
        break_reminders: [
          {
            reminder_type: ReminderType.EYE_20_20_20,
            response_status: ReminderResponseStatus.COMPLETED,
          },
          {
            reminder_type: ReminderType.STRETCH,
            response_status: ReminderResponseStatus.SNOOZED,
          },
          {
            reminder_type: ReminderType.EYE_20_20_20,
            response_status: ReminderResponseStatus.SKIPPED,
          },
        ],
        physical_comfort_checkin: {
          eye_discomfort: 1,
          neck_discomfort: 0,
          back_discomfort: 2,
        },
      },
      {
        id_activity: 'a2',
        entry_method: EntryMethod.MANUAL,
        session_status: SessionStatus.COMPLETED,
        category: 'MEDIA_SOSIAL',
        device: 'SMARTPHONE',
        activity_date: new Date('2026-12-30T00:00:00.000Z'),
        started_at: null,
        ended_at: null,
        paused_seconds: 0,
        duration_seconds: 1800,
        break_reminders: [],
        physical_comfort_checkin: {
          eye_discomfort: 2,
          neck_discomfort: 1,
          back_discomfort: 0,
        },
      },
      {
        id_activity: 'a3',
        entry_method: EntryMethod.MANUAL,
        session_status: SessionStatus.COMPLETED,
        category: 'BELAJAR_KERJA',
        device: 'LAPTOP',
        activity_date: new Date('2026-12-30T00:00:00.000Z'),
        started_at: null,
        ended_at: null,
        paused_seconds: 0,
        duration_seconds: 1800,
        break_reminders: [],
        physical_comfort_checkin: null,
      },
    ]);
    mockPrisma.screenActivity.aggregate.mockResolvedValue({
      _sum: { duration_seconds: 3600 },
      _count: { _all: 1 },
    });
    mockPrisma.screenActivity.findFirst.mockResolvedValue(null);
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      daily_target_enabled: true,
      daily_target_minutes: 240,
      eye_reminder_enabled: true,
      eye_reminder_interval_min: 20,
      stretch_reminder_enabled: true,
      stretch_reminder_interval_min: 45,
      snooze_duration_min: 5,
      sound_enabled: true,
    });
    mockPrisma.ergonomicAssessment.findFirst.mockResolvedValue({
      id_assessment: 'erg-1',
      applied_count: 6,
      assessed_at: new Date('2026-12-29T03:00:00.000Z'),
    });

    const res = await service.getSummary('user-1', {
      period: 'daily',
      date: '2026-12-30',
    });

    expect(res.kpi.totalDurationSeconds).toBe(7200);
    expect(res.kpi.totalActivities).toBe(3);
    expect(res.kpi.manualCount).toBe(2);
    expect(res.kpi.timerCount).toBe(1);
    expect(res.kpi.dominantCategory?.code).toBe('BELAJAR_KERJA');
    expect(res.kpi.target.enabled).toBe(true);
    expect(res.kpi.target.percentUsed).toBe(50);
    expect(res.trend.mode).toBe('sessions');
    expect(res.trend.unplottedManualCount).toBe(2);
    expect(res.trend.points).toHaveLength(1);
    expect(res.insights.thresholds.sessions.met).toBe(true);
    expect(res.insights.thresholds.reminders.met).toBe(true);
    expect(res.insights.thresholds.checkins.met).toBe(true);
    expect(res.insights.items).toHaveLength(2);
    expect(res.supporting.latestErgonomic?.appliedCount).toBe(6);
  });
});

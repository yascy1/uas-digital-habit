import { BadRequestException, Injectable } from '@nestjs/common';
import {
  EntryMethod,
  Prisma,
  SessionStatus,
  type PhysicalComfortCheckin,
  type ScreenActivity,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_DEVICES,
  ACTIVITY_DEVICE_LABELS,
} from './activities.constants.js';
import type { CreateManualActivityDto } from './dto/create-manual-activity.dto.js';
import type { ListActivitiesQueryDto } from './dto/list-activities-query.dto.js';

export interface SerializedActivity {
  id: string;
  entryMethod: EntryMethod;
  sessionStatus: SessionStatus;
  category: string;
  device: string;
  activityDate: string;
  startedAt: string | null;
  endedAt: string | null;
  pausedSeconds: number;
  durationSeconds: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  hasCheckin: boolean;
  checkin: {
    id: string;
    eyeDiscomfort: number;
    neckDiscomfort: number;
    backDiscomfort: number;
    notes: string | null;
    createdAt: string;
  } | null;
  reminderCount: number;
}

type ActivityWithRelations = ScreenActivity & {
  physical_comfort_checkin?: PhysicalComfortCheckin | null;
  _count?: { break_reminders: number };
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseStrictDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    throw new BadRequestException('Tanggal aktivitas tidak valid.');
  }
  return parsed;
}

function formatDateOnlyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  private serialize(item: ActivityWithRelations): SerializedActivity {
    const ci = item.physical_comfort_checkin ?? null;
    return {
      id: item.id_activity,
      entryMethod: item.entry_method,
      sessionStatus: item.session_status,
      category: item.category,
      device: item.device,
      activityDate: formatDateOnlyUtc(item.activity_date),
      startedAt: item.started_at ? item.started_at.toISOString() : null,
      endedAt: item.ended_at ? item.ended_at.toISOString() : null,
      pausedSeconds: item.paused_seconds,
      durationSeconds: item.duration_seconds,
      notes: item.notes,
      createdAt: item.created_at.toISOString(),
      updatedAt: item.updated_at.toISOString(),
      hasCheckin: Boolean(ci),
      checkin: ci
        ? {
            id: ci.id_checkin,
            eyeDiscomfort: ci.eye_discomfort,
            neckDiscomfort: ci.neck_discomfort,
            backDiscomfort: ci.back_discomfort,
            notes: ci.notes,
            createdAt: ci.created_at.toISOString(),
          }
        : null,
      reminderCount: item._count?.break_reminders ?? 0,
    };
  }

  async createManual(
    userId: string,
    dto: CreateManualActivityDto,
  ): Promise<SerializedActivity> {
    const hours = dto.durationHours ?? 0;
    const minutes = dto.durationMinutes ?? 0;
    const totalMinutes = hours * 60 + minutes;

    if (totalMinutes <= 0) {
      throw new BadRequestException(
        'Total durasi aktivitas harus lebih besar dari 0 menit.',
      );
    }

    if (totalMinutes > 24 * 60) {
      throw new BadRequestException(
        'Total durasi aktivitas tidak boleh melebihi 24 jam.',
      );
    }

    const parsedDate = parseStrictDateOnly(dto.activityDate);
    const todayStr = getTodayDateString();
    if (dto.activityDate > todayStr) {
      throw new BadRequestException(
        'Tanggal aktivitas tidak boleh melewati tanggal hari ini.',
      );
    }

    const created = await this.prisma.screenActivity.create({
      data: {
        id_user: userId,
        entry_method: EntryMethod.MANUAL,
        session_status: SessionStatus.COMPLETED,
        category: dto.category,
        device: dto.device,
        activity_date: parsedDate,
        started_at: null,
        ended_at: null,
        paused_at: null,
        last_heartbeat_at: null,
        paused_seconds: 0,
        duration_seconds: totalMinutes * 60,
        notes: dto.notes?.trim() ? dto.notes.trim() : null,
      },
      include: {
        physical_comfort_checkin: true,
        _count: { select: { break_reminders: true } },
      },
    });

    return this.serialize(created);
  }

  async listActivities(userId: string, query: ListActivitiesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortBy = query.sortBy ?? 'activity_date';
    const sortOrder = query.sortOrder ?? 'desc';

    if (query.startDate && query.endDate && query.startDate > query.endDate) {
      throw new BadRequestException(
        'Tanggal mulai tidak boleh melebihi tanggal selesai.',
      );
    }

    const where: Prisma.ScreenActivityWhereInput = {
      id_user: userId,
      session_status: SessionStatus.COMPLETED,
    };

    if (query.category) {
      where.category = query.category;
    }

    if (query.device) {
      where.device = query.device;
    }

    if (query.startDate || query.endDate) {
      where.activity_date = {
        ...(query.startDate
          ? { gte: parseStrictDateOnly(query.startDate) }
          : {}),
        ...(query.endDate ? { lte: parseStrictDateOnly(query.endDate) } : {}),
      };
    }

    const trimmedSearch = query.search?.trim().toLowerCase();
    if (trimmedSearch) {
      const matchedCategories = ACTIVITY_CATEGORIES.filter(
        (cat) =>
          cat.toLowerCase().includes(trimmedSearch) ||
          ACTIVITY_CATEGORY_LABELS[cat].toLowerCase().includes(trimmedSearch),
      );
      const matchedDevices = ACTIVITY_DEVICES.filter(
        (dev) =>
          dev.toLowerCase().includes(trimmedSearch) ||
          ACTIVITY_DEVICE_LABELS[dev].toLowerCase().includes(trimmedSearch),
      );

      const orConditions: Prisma.ScreenActivityWhereInput[] = [
        { notes: { contains: trimmedSearch, mode: 'insensitive' } },
      ];
      if (matchedCategories.length > 0) {
        orConditions.push({ category: { in: matchedCategories } });
      }
      if (matchedDevices.length > 0) {
        orConditions.push({ device: { in: matchedDevices } });
      }
      where.OR = orConditions;
    }

    const orderBy: Prisma.ScreenActivityOrderByWithRelationInput[] = [
      { [sortBy]: sortOrder },
      { created_at: 'desc' },
    ];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.screenActivity.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          physical_comfort_checkin: true,
          _count: { select: { break_reminders: true } },
        },
      }),
      this.prisma.screenActivity.count({ where }),
    ]);

    return {
      data: items.map((item) => this.serialize(item)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
}

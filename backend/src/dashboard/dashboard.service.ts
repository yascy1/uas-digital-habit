import { BadRequestException, Injectable } from '@nestjs/common';
import {
  EntryMethod,
  ReminderResponseStatus,
  ReminderType,
  SessionStatus,
} from '@prisma/client';
import {
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_DEVICE_LABELS,
  type ActivityCategory,
  type ActivityDevice,
} from '../activities/activities.constants.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  DashboardPeriod,
  DashboardSummaryQueryDto,
} from './dto/dashboard-summary-query.dto.js';

const MIN_SESSIONS_THRESHOLD = 3;
const MIN_REMINDERS_THRESHOLD = 3;
const MIN_CHECKINS_THRESHOLD = 2;

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function formatDateOnlyLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateOnlyUtc(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parseStrictUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    throw new BadRequestException('Tanggal tidak valid.');
  }
  return parsed;
}

function addUtcDays(d: Date, days: number): Date {
  const copy = new Date(d.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function formatDurationId(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe < 60) return `${safe}d`;
  const mins = Math.floor(safe / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}j ${m}m` : `${h}j`;
}

function formatDateLongId(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getCategoryLabel(code: string): string {
  return ACTIVITY_CATEGORY_LABELS[code as ActivityCategory] ?? code;
}

function getDeviceLabel(code: string): string {
  return ACTIVITY_DEVICE_LABELS[code as ActivityDevice] ?? code;
}

function computePeriodBounds(
  period: DashboardPeriod,
  anchorStr: string,
  todayStr: string,
) {
  const anchor = parseStrictUtcDate(anchorStr);

  if (period === 'daily') {
    const prev = addUtcDays(anchor, -1);
    return {
      startDate: anchor,
      endDate: anchor,
      startStr: anchorStr,
      endStr: anchorStr,
      prevStartDate: prev,
      prevEndDate: prev,
      totalDays: 1,
      elapsedDays: 1,
      isOngoing: anchorStr === todayStr,
    };
  }

  if (period === 'weekly') {
    const dow = anchor.getUTCDay(); // 0=Sun..6=Sat
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const startDate = addUtcDays(anchor, mondayOffset);
    const endDate = addUtcDays(startDate, 6);
    const startStr = formatDateOnlyUtc(startDate);
    const endStr = formatDateOnlyUtc(endDate);
    const isOngoing = startStr <= todayStr && todayStr <= endStr;
    const todayUtc = parseStrictUtcDate(todayStr);
    const elapsedDays = isOngoing
      ? Math.max(
          1,
          Math.min(
            7,
            Math.floor(
              (todayUtc.getTime() - startDate.getTime()) / (86400 * 1000),
            ) + 1,
          ),
        )
      : 7;

    return {
      startDate,
      endDate,
      startStr,
      endStr,
      prevStartDate: addUtcDays(startDate, -7),
      prevEndDate: addUtcDays(endDate, -7),
      totalDays: 7,
      elapsedDays,
      isOngoing,
    };
  }

  // monthly
  const y = anchor.getUTCFullYear();
  const m = anchor.getUTCMonth();
  const startDate = new Date(Date.UTC(y, m, 1));
  const endDate = new Date(Date.UTC(y, m + 1, 0));
  const prevStartDate = new Date(Date.UTC(y, m - 1, 1));
  const prevEndDate = new Date(Date.UTC(y, m, 0));
  const totalDays = endDate.getUTCDate();
  const startStr = formatDateOnlyUtc(startDate);
  const endStr = formatDateOnlyUtc(endDate);
  const isOngoing = startStr <= todayStr && todayStr <= endStr;
  const todayUtc = parseStrictUtcDate(todayStr);
  const elapsedDays = isOngoing
    ? Math.max(1, Math.min(totalDays, todayUtc.getUTCDate()))
    : totalDays;

  return {
    startDate,
    endDate,
    startStr,
    endStr,
    prevStartDate,
    prevEndDate,
    totalDays,
    elapsedDays,
    isOngoing,
  };
}

function formatClockLocal(d: Date): string {
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: string, query: DashboardSummaryQueryDto) {
    const period: DashboardPeriod = query.period ?? 'daily';
    const todayStr = formatDateOnlyLocal(new Date());
    const anchorStr = query.date ?? todayStr;

    const bounds = computePeriodBounds(period, anchorStr, todayStr);

    const [
      activities,
      prevAgg,
      activeSession,
      preferences,
      latestErgonomic,
    ] = await Promise.all([
      this.prisma.screenActivity.findMany({
        where: {
          id_user: userId,
          session_status: SessionStatus.COMPLETED,
          activity_date: {
            gte: bounds.startDate,
            lte: bounds.endDate,
          },
        },
        include: {
          break_reminders: true,
          physical_comfort_checkin: true,
        },
        orderBy: [
          { activity_date: 'asc' },
          { started_at: 'asc' },
          { created_at: 'asc' },
        ],
      }),
      this.prisma.screenActivity.aggregate({
        where: {
          id_user: userId,
          session_status: SessionStatus.COMPLETED,
          activity_date: {
            gte: bounds.prevStartDate,
            lte: bounds.prevEndDate,
          },
        },
        _sum: { duration_seconds: true },
        _count: { _all: true },
      }),
      this.prisma.screenActivity.findFirst({
        where: {
          id_user: userId,
          session_status: { in: [SessionStatus.ACTIVE, SessionStatus.PAUSED] },
        },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.userPreference.findUnique({
        where: { id_user: userId },
      }),
      this.prisma.ergonomicAssessment.findFirst({
        where: { id_user: userId },
        orderBy: { assessed_at: 'desc' },
      }),
    ]);

    // 1. Core KPI Aggregation (guard against division-by-zero)
    const totalActivities = activities.length;
    let totalDurationSeconds = 0;
    let manualCount = 0;
    let timerCount = 0;

    const categoryMap = new Map<
      string,
      { count: number; durationSeconds: number }
    >();
    const deviceMap = new Map<
      string,
      { count: number; durationSeconds: number }
    >();
    const dailyDurationMap = new Map<
      string,
      { durationSeconds: number; activityCount: number }
    >();

    // Supporting feature counters
    let remTotal = 0;
    let remCompleted = 0;
    let remSnoozed = 0;
    let remSkipped = 0;
    let remIgnored = 0;
    let eyeRemTotal = 0;
    let eyeRemCompleted = 0;
    let stretchRemTotal = 0;
    let stretchRemCompleted = 0;

    let checkinTotal = 0;
    const discomfort = {
      eye: { reported: 0, mild: 0, moderate: 0, severe: 0 },
      neck: { reported: 0, mild: 0, moderate: 0, severe: 0 },
      back: { reported: 0, mild: 0, moderate: 0, severe: 0 },
    };

    for (const act of activities) {
      totalDurationSeconds += act.duration_seconds;
      if (act.entry_method === EntryMethod.MANUAL) manualCount++;
      else timerCount++;

      const catAcc = categoryMap.get(act.category) ?? {
        count: 0,
        durationSeconds: 0,
      };
      catAcc.count += 1;
      catAcc.durationSeconds += act.duration_seconds;
      categoryMap.set(act.category, catAcc);

      const devAcc = deviceMap.get(act.device) ?? {
        count: 0,
        durationSeconds: 0,
      };
      devAcc.count += 1;
      devAcc.durationSeconds += act.duration_seconds;
      deviceMap.set(act.device, devAcc);

      const dayKey = formatDateOnlyUtc(act.activity_date);
      const dayAcc = dailyDurationMap.get(dayKey) ?? {
        durationSeconds: 0,
        activityCount: 0,
      };
      dayAcc.durationSeconds += act.duration_seconds;
      dayAcc.activityCount += 1;
      dailyDurationMap.set(dayKey, dayAcc);

      for (const rem of act.break_reminders) {
        remTotal += 1;
        if (rem.reminder_type === ReminderType.EYE_20_20_20) {
          eyeRemTotal += 1;
          if (rem.response_status === ReminderResponseStatus.COMPLETED) {
            eyeRemCompleted += 1;
          }
        } else {
          stretchRemTotal += 1;
          if (rem.response_status === ReminderResponseStatus.COMPLETED) {
            stretchRemCompleted += 1;
          }
        }

        switch (rem.response_status) {
          case ReminderResponseStatus.COMPLETED:
            remCompleted += 1;
            break;
          case ReminderResponseStatus.SNOOZED:
            remSnoozed += 1;
            break;
          case ReminderResponseStatus.SKIPPED:
            remSkipped += 1;
            break;
          case ReminderResponseStatus.IGNORED:
            remIgnored += 1;
            break;
        }
      }

      if (act.physical_comfort_checkin) {
        checkinTotal += 1;
        const ci = act.physical_comfort_checkin;
        const tallyArea = (
          area: { reported: number; mild: number; moderate: number; severe: number },
          val: number,
        ) => {
          if (val > 0) area.reported += 1;
          if (val === 1) area.mild += 1;
          else if (val === 2) area.moderate += 1;
          else if (val === 3) area.severe += 1;
        };
        tallyArea(discomfort.eye, ci.eye_discomfort);
        tallyArea(discomfort.neck, ci.neck_discomfort);
        tallyArea(discomfort.back, ci.back_discomfort);
      }
    }

    const activeDaysCount = dailyDurationMap.size;
    const avgDurationPerActiveDaySeconds =
      activeDaysCount > 0
        ? Math.round(totalDurationSeconds / activeDaysCount)
        : 0;
    const avgDurationPerActivitySeconds =
      totalActivities > 0
        ? Math.round(totalDurationSeconds / totalActivities)
        : 0;

    // 2. Distributions
    const byCategory = Array.from(categoryMap.entries())
      .map(([code, stat]) => ({
        code,
        count: stat.count,
        durationSeconds: stat.durationSeconds,
        percentage:
          totalDurationSeconds > 0
            ? Math.round((stat.durationSeconds / totalDurationSeconds) * 100)
            : 0,
      }))
      .sort(
        (a, b) =>
          b.durationSeconds - a.durationSeconds ||
          b.count - a.count ||
          a.code.localeCompare(b.code),
      );

    const byDevice = Array.from(deviceMap.entries())
      .map(([code, stat]) => ({
        code,
        count: stat.count,
        durationSeconds: stat.durationSeconds,
        percentage:
          totalDurationSeconds > 0
            ? Math.round((stat.durationSeconds / totalDurationSeconds) * 100)
            : 0,
      }))
      .sort(
        (a, b) =>
          b.durationSeconds - a.durationSeconds ||
          b.count - a.count ||
          a.code.localeCompare(b.code),
      );

    const dominantCategory = byCategory[0] ?? null;
    const dominantDeviceByCount =
      Array.from(deviceMap.entries())
        .map(([code, stat]) => ({
          code,
          count: stat.count,
          durationSeconds: stat.durationSeconds,
          percentage:
            totalActivities > 0
              ? Math.round((stat.count / totalActivities) * 100)
              : 0,
        }))
        .sort(
          (a, b) =>
            b.count - a.count ||
            b.durationSeconds - a.durationSeconds ||
            a.code.localeCompare(b.code),
        )[0] ?? null;

    // 3. Previous period comparison
    const prevDuration = prevAgg._sum.duration_seconds ?? 0;
    const prevCount = prevAgg._count._all ?? 0;
    const deltaSeconds = totalDurationSeconds - prevDuration;
    const comparisonDirection: 'up' | 'down' | 'same' | 'no_data' =
      prevCount === 0
        ? 'no_data'
        : deltaSeconds > 0
          ? 'up'
          : deltaSeconds < 0
            ? 'down'
            : 'same';

    // 4. Personal Target Comparison (BR-07.3: only when enabled in Profil)
    const targetEnabled = Boolean(
      preferences?.daily_target_enabled &&
        preferences.daily_target_minutes &&
        preferences.daily_target_minutes > 0,
    );
    const dailyTargetMinutes = targetEnabled
      ? (preferences?.daily_target_minutes ?? null)
      : null;
    const periodTargetSeconds =
      targetEnabled && dailyTargetMinutes
        ? dailyTargetMinutes * 60 * bounds.totalDays
        : null;
    const targetPercentUsed =
      periodTargetSeconds && periodTargetSeconds > 0
        ? Math.round((totalDurationSeconds / periodTargetSeconds) * 100)
        : null;

    // 5. Trend series (separate manual without started_at on daily hourly chart)
    let trend:
      | {
          mode: 'sessions';
          unplottedManualCount: number;
          points: Array<{
            id: string;
            label: string;
            startedAt: string | null;
            durationSeconds: number;
            durationMinutes: number;
            category: string;
            device: string;
          }>;
        }
      | {
          mode: 'daily_series';
          unplottedManualCount: number;
          points: Array<{
            date: string;
            label: string;
            durationSeconds: number | null;
            durationMinutes: number | null;
            activityCount: number;
            isFuture: boolean;
          }>;
        };

    if (period === 'daily') {
      const timedActivities = activities.filter((a) => a.started_at !== null);
      const unplottedManualCount = activities.length - timedActivities.length;
      trend = {
        mode: 'sessions',
        unplottedManualCount,
        points: timedActivities.map((a) => ({
          id: a.id_activity,
          label: a.started_at ? formatClockLocal(a.started_at) : '-',
          startedAt: a.started_at ? a.started_at.toISOString() : null,
          durationSeconds: a.duration_seconds,
          durationMinutes: Math.round((a.duration_seconds / 60) * 10) / 10,
          category: a.category,
          device: a.device,
        })),
      };
    } else {
      const points: Array<{
        date: string;
        label: string;
        durationSeconds: number | null;
        durationMinutes: number | null;
        activityCount: number;
        isFuture: boolean;
      }> = [];
      let cursor = new Date(bounds.startDate.getTime());
      while (cursor <= bounds.endDate) {
        const dayStr = formatDateOnlyUtc(cursor);
        const isFuture = dayStr > todayStr;
        const stat = dailyDurationMap.get(dayStr);
        const label =
          period === 'weekly'
            ? DAY_NAMES_ID[cursor.getUTCDay()]
            : `${String(cursor.getUTCDate()).padStart(2, '0')}/${String(
                cursor.getUTCMonth() + 1,
              ).padStart(2, '0')}`;
        points.push({
          date: dayStr,
          label,
          durationSeconds: isFuture ? null : (stat?.durationSeconds ?? 0),
          durationMinutes: isFuture
            ? null
            : Math.round(((stat?.durationSeconds ?? 0) / 60) * 10) / 10,
          activityCount: isFuture ? 0 : (stat?.activityCount ?? 0),
          isFuture,
        });
        cursor = addUtcDays(cursor, 1);
      }
      trend = {
        mode: 'daily_series',
        unplottedManualCount: 0,
        points,
      };
    }

    // 6. Thresholds & Descriptive Insights (BR-07.4 & BR-07.5 — zero medical/causal claims)
    const sessionsMet = totalActivities >= MIN_SESSIONS_THRESHOLD;
    const remindersMet = remTotal >= MIN_REMINDERS_THRESHOLD;
    const checkinsMet = checkinTotal >= MIN_CHECKINS_THRESHOLD;

    const insightItems: Array<{
      id: string;
      badge: string;
      title: string;
      description: string;
    }> = [];

    if (sessionsMet && dominantCategory) {
      const catLabel = getCategoryLabel(dominantCategory.code);
      const devSentence = dominantDeviceByCount
        ? ` Perangkat tersering adalah ${getDeviceLabel(dominantDeviceByCount.code)} (${dominantDeviceByCount.count}/${totalActivities} aktivitas).`
        : '';
      insightItems.push({
        id: 'dominant-category',
        badge: `Dari ${totalActivities} aktivitas`,
        title: `${catLabel} menempati durasi terlama`,
        description: `${catLabel} tercatat ${formatDurationId(dominantCategory.durationSeconds)} dari total ${formatDurationId(totalDurationSeconds)} (${dominantCategory.percentage}%).${devSentence}`,
      });

      // Peak day or longest session descriptive summary
      let secondDesc = `Rata-rata durasi adalah ${formatDurationId(avgDurationPerActivitySeconds)} per aktivitas.`;
      if (period !== 'daily' && dailyDurationMap.size > 0) {
        const peakDay = Array.from(dailyDurationMap.entries()).sort(
          (a, b) => b[1].durationSeconds - a[1].durationSeconds,
        )[0];
        if (peakDay) {
          secondDesc = `Durasi harian tertinggi tercatat pada ${formatDateLongId(peakDay[0])} (${formatDurationId(peakDay[1].durationSeconds)}) dari ${activeDaysCount} hari aktif.`;
        }
      }
      insightItems.push({
        id: 'method-mix',
        badge:
          period === 'daily'
            ? `${totalActivities} sesi tercatat`
            : `${activeDaysCount} hari aktif`,
        title: `Kombinasi pencatatan ${manualCount} manual dan ${timerCount} timer`,
        description: `${secondDesc} Metode pencatatan mencakup ${manualCount} manual dan ${timerCount} timer pada periode ini.`,
      });
    }

    const respondedCount = remCompleted + remSnoozed + remSkipped;

    return {
      period: {
        type: period,
        anchorDate: anchorStr,
        startDate: bounds.startStr,
        endDate: bounds.endStr,
        totalDays: bounds.totalDays,
        elapsedDays: bounds.elapsedDays,
        isOngoing: bounds.isOngoing,
      },
      kpi: {
        totalDurationSeconds,
        totalActivities,
        manualCount,
        timerCount,
        activeDaysCount,
        avgDurationPerActiveDaySeconds,
        avgDurationPerActivitySeconds,
        dominantCategory,
        dominantDevice: dominantDeviceByCount,
        comparison: {
          previousTotalDurationSeconds: prevDuration,
          previousActivityCount: prevCount,
          deltaSeconds,
          direction: comparisonDirection,
        },
        target: {
          enabled: targetEnabled,
          dailyTargetMinutes,
          periodTargetSeconds,
          percentUsed: targetPercentUsed,
        },
      },
      distributions: {
        byCategory,
        byDevice,
      },
      trend,
      insights: {
        thresholds: {
          sessions: {
            current: totalActivities,
            minimum: MIN_SESSIONS_THRESHOLD,
            met: sessionsMet,
          },
          reminders: {
            current: remTotal,
            minimum: MIN_REMINDERS_THRESHOLD,
            met: remindersMet,
          },
          checkins: {
            current: checkinTotal,
            minimum: MIN_CHECKINS_THRESHOLD,
            met: checkinsMet,
          },
        },
        limitationNote:
          'Ambang minimum tampilan (3 sesi, 3 pengingat, 2 check-in) merupakan batas deskriptif aplikasi, bukan ukuran kecukupan klinis maupun statistik.',
        items: insightItems,
      },
      supporting: {
        activeSession: activeSession
          ? {
              id: activeSession.id_activity,
              status: activeSession.session_status,
              category: activeSession.category,
              device: activeSession.device,
              startedAt: activeSession.started_at?.toISOString() ?? null,
            }
          : null,
        preferences: {
          eyeReminderEnabled: preferences?.eye_reminder_enabled ?? true,
          eyeReminderIntervalMin: preferences?.eye_reminder_interval_min ?? 20,
          stretchReminderEnabled: preferences?.stretch_reminder_enabled ?? true,
          stretchReminderIntervalMin:
            preferences?.stretch_reminder_interval_min ?? 45,
          snoozeDurationMin: preferences?.snooze_duration_min ?? 5,
          soundEnabled: preferences?.sound_enabled ?? true,
        },
        reminders: {
          total: remTotal,
          responded: respondedCount,
          completed: remCompleted,
          snoozed: remSnoozed,
          skipped: remSkipped,
          ignored: remIgnored,
          eyeTotal: eyeRemTotal,
          eyeCompleted: eyeRemCompleted,
          stretchTotal: stretchRemTotal,
          stretchCompleted: stretchRemCompleted,
          meetsThreshold: remindersMet,
          minRequired: MIN_REMINDERS_THRESHOLD,
        },
        comfortCheckins: {
          total: checkinTotal,
          completedSessions: totalActivities,
          coveragePercent:
            totalActivities > 0
              ? Math.round((checkinTotal / totalActivities) * 100)
              : 0,
          meetsThreshold: checkinsMet,
          minRequired: MIN_CHECKINS_THRESHOLD,
          areas: discomfort,
        },
        latestErgonomic: latestErgonomic
          ? {
              id: latestErgonomic.id_assessment,
              appliedCount: latestErgonomic.applied_count,
              totalItems: 8,
              percentage: Math.round((latestErgonomic.applied_count / 8) * 100),
              assessedAt: latestErgonomic.assessed_at.toISOString(),
            }
          : null,
      },
    };
  }
}

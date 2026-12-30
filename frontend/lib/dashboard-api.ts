import { apiClient } from "./api-client";

export type DashboardPeriod = "daily" | "weekly" | "monthly";

export interface DistributionSlice {
  code: string;
  count: number;
  durationSeconds: number;
  percentage: number;
}

export interface ThresholdStatus {
  current: number;
  minimum: number;
  met: boolean;
}

export interface DiscomfortAreaStat {
  reported: number;
  mild: number;
  moderate: number;
  severe: number;
}

export interface DashboardSummaryResponse {
  period: {
    type: DashboardPeriod;
    anchorDate: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    elapsedDays: number;
    isOngoing: boolean;
  };
  kpi: {
    totalDurationSeconds: number;
    totalActivities: number;
    manualCount: number;
    timerCount: number;
    activeDaysCount: number;
    avgDurationPerActiveDaySeconds: number;
    avgDurationPerActivitySeconds: number;
    dominantCategory: DistributionSlice | null;
    dominantDevice: DistributionSlice | null;
    comparison: {
      previousTotalDurationSeconds: number;
      previousActivityCount: number;
      deltaSeconds: number;
      direction: "up" | "down" | "same" | "no_data";
    };
    target: {
      enabled: boolean;
      dailyTargetMinutes: number | null;
      periodTargetSeconds: number | null;
      percentUsed: number | null;
    };
  };
  distributions: {
    byCategory: DistributionSlice[];
    byDevice: DistributionSlice[];
  };
  trend:
    | {
        mode: "sessions";
        unplottedManualCount: number;
        points: Array<{
          id: string;
          label: string;
          startedAt?: string | null;
          durationSeconds: number;
          durationMinutes: number;
          category: string;
          device: string;
        }>;
      }
    | {
        mode: "daily_series";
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
  insights: {
    thresholds: {
      sessions: ThresholdStatus;
      reminders: ThresholdStatus;
      checkins: ThresholdStatus;
    };
    limitationNote: string;
    items: Array<{
      id: string;
      badge: string;
      title: string;
      description: string;
    }>;
  };
  supporting: {
    activeSession: {
      id: string;
      status: "ACTIVE" | "PAUSED";
      category: string;
      device: string;
      startedAt: string | null;
    } | null;
    preferences: {
      eyeReminderEnabled: boolean;
      eyeReminderIntervalMin: number;
      stretchReminderEnabled: boolean;
      stretchReminderIntervalMin: number;
      snoozeDurationMin: number;
      soundEnabled: boolean;
    };
    reminders: {
      total: number;
      responded: number;
      completed: number;
      snoozed: number;
      skipped: number;
      ignored: number;
      eyeTotal: number;
      eyeCompleted: number;
      stretchTotal: number;
      stretchCompleted: number;
      meetsThreshold: boolean;
      minRequired: number;
    };
    comfortCheckins: {
      total: number;
      completedSessions: number;
      coveragePercent: number;
      meetsThreshold: boolean;
      minRequired: number;
      areas: {
        eye: DiscomfortAreaStat;
        neck: DiscomfortAreaStat;
        back: DiscomfortAreaStat;
      };
    };
    latestErgonomic: {
      id: string;
      appliedCount: number;
      totalItems: number;
      percentage: number;
      assessedAt: string;
    } | null;
  };
}

export async function fetchDashboardSummary(params: {
  period: DashboardPeriod;
  date: string;
}): Promise<DashboardSummaryResponse> {
  const { data } = await apiClient.get<DashboardSummaryResponse>(
    "/dashboard/summary",
    { params },
  );
  return data;
}

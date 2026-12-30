import { apiClient } from "./api-client";
import type {
  ActivityCategory,
  ActivityDevice,
  EntryMethod,
} from "./constants/activity";

export interface ActivityCheckinDto {
  id: string;
  eyeDiscomfort: number;
  neckDiscomfort: number;
  backDiscomfort: number;
  notes: string | null;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  entryMethod: EntryMethod;
  sessionStatus: "ACTIVE" | "PAUSED" | "COMPLETED";
  category: ActivityCategory;
  device: ActivityDevice;
  activityDate: string;
  startedAt: string | null;
  endedAt: string | null;
  pausedSeconds: number;
  durationSeconds: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  hasCheckin: boolean;
  checkin: ActivityCheckinDto | null;
  reminderCount: number;
}

export interface ActivityListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ActivityListResponse {
  data: ActivityItem[];
  meta: ActivityListMeta;
}

export interface CreateManualActivityPayload {
  category: ActivityCategory;
  device: ActivityDevice;
  durationHours: number;
  durationMinutes: number;
  activityDate: string;
  notes?: string;
}

export interface ListActivitiesParams {
  search?: string;
  category?: ActivityCategory | "";
  device?: ActivityDevice | "";
  startDate?: string;
  endDate?: string;
  sortBy?: "activity_date" | "duration_seconds" | "created_at" | "category";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export async function createManualActivity(
  payload: CreateManualActivityPayload,
): Promise<{ message: string; activity: ActivityItem }> {
  const { data } = await apiClient.post<{
    message: string;
    activity: ActivityItem;
  }>("/activities/manual", payload);
  return data;
}

export async function fetchActivities(
  params: ListActivitiesParams = {},
): Promise<ActivityListResponse> {
  const query: Record<string, string | number> = {};
  if (params.search?.trim()) query.search = params.search.trim();
  if (params.category) query.category = params.category;
  if (params.device) query.device = params.device;
  if (params.startDate) query.startDate = params.startDate;
  if (params.endDate) query.endDate = params.endDate;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const { data } = await apiClient.get<ActivityListResponse>("/activities", {
    params: query,
  });
  return data;
}

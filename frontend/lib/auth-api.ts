import { apiClient } from "./api-client";

export interface UserPreferencesDto {
  dailyTargetEnabled: boolean;
  dailyTargetMinutes: number | null;
  eyeReminderEnabled: boolean;
  eyeReminderIntervalMin: number;
  stretchReminderEnabled: boolean;
  stretchReminderIntervalMin: number;
  snoozeDurationMin: number;
  soundEnabled: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bannerTheme: string;
  createdAt: string;
  preferences: UserPreferencesDto | null;
}

export interface AuthResponse {
  message: string;
  user: AuthUser;
}

export async function registerAccount(payload: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);
  return data;
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
}

export async function logoutAccount(): Promise<void> {
  await apiClient.post("/auth/logout");
}

/**
 * Validasi sesi aktif via GET /api/auth/me (HTTP-only Cookie).
 * Mengembalikan AuthUser hanya jika server menjawab 200 OK.
 */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await apiClient.get<{ user: AuthUser }>("/auth/me");
    if (response.status === 200 && response.data?.user) {
      return response.data.user;
    }
    return null;
  } catch {
    return null;
  }
}

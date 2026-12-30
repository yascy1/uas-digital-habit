export interface JwtPayload {
  sub: string;
  email: string;
}

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bannerTheme: string;
  createdAt: Date;
  preferences: {
    dailyTargetEnabled: boolean;
    dailyTargetMinutes: number | null;
    eyeReminderEnabled: boolean;
    eyeReminderIntervalMin: number;
    stretchReminderEnabled: boolean;
    stretchReminderIntervalMin: number;
    snoozeDurationMin: number;
    soundEnabled: boolean;
  } | null;
}

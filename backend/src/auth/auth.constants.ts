import type { CookieOptions } from 'express';

export const AUTH_COOKIE_NAME = 'dh_access_token';

const DEV_FALLBACK_JWT_SECRET = 'digital-habit-dev-jwt-secret-change-in-prod';
const DEFAULT_JWT_EXPIRES_IN = '7d';
const DEFAULT_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    if (!secret || secret === DEV_FALLBACK_JWT_SECRET || secret.length < 32) {
      throw new Error(
        'JWT_SECRET wajib diatur dengan minimal 32 karakter dan bukan nilai default pada lingkungan production.',
      );
    }
    return secret;
  }

  return secret || DEV_FALLBACK_JWT_SECRET;
}

export function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN?.trim() || DEFAULT_JWT_EXPIRES_IN;
}

function parseDurationToMs(raw: string): number {
  const match = /^(\d+)\s*([smhd])$/i.exec(raw.trim());
  if (!match) {
    const asSec = Number(raw);
    if (Number.isFinite(asSec) && asSec > 0) {
      return Math.floor(asSec * 1000);
    }
    return DEFAULT_COOKIE_MAX_AGE_MS;
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] ?? 1000);
}

export function getAuthCookieOptions(): CookieOptions {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: parseDurationToMs(getJwtExpiresIn()),
  };
}

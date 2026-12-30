import type { CookieOptions } from 'express';

export const AUTH_COOKIE_NAME = 'dh_access_token';

export function getJwtSecret(): string {
  return (
    process.env.JWT_SECRET ?? 'digital-habit-dev-jwt-secret-change-in-prod'
  );
}

export function getAuthCookieOptions(): CookieOptions {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

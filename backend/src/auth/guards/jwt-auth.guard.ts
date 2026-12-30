import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../auth.constants.js';
import type { AuthenticatedUser, JwtPayload } from '../auth.types.js';

export interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

    if (!token) {
      throw new UnauthorizedException('Sesi autentikasi tidak ditemukan.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: getJwtSecret(),
      });
    } catch {
      throw new UnauthorizedException(
        'Sesi autentikasi tidak valid atau telah kedaluwarsa.',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id_user: payload.sub },
      include: { preferences: true },
    });

    if (!user) {
      throw new UnauthorizedException('Akun pengguna tidak ditemukan.');
    }

    req.user = {
      id: user.id_user,
      fullName: user.full_name,
      email: user.email,
      avatarUrl: user.avatar_url,
      bannerTheme: user.banner_theme,
      createdAt: user.created_at,
      preferences: user.preferences
        ? {
            dailyTargetEnabled: user.preferences.daily_target_enabled,
            dailyTargetMinutes: user.preferences.daily_target_minutes,
            eyeReminderEnabled: user.preferences.eye_reminder_enabled,
            eyeReminderIntervalMin: user.preferences.eye_reminder_interval_min,
            stretchReminderEnabled: user.preferences.stretch_reminder_enabled,
            stretchReminderIntervalMin:
              user.preferences.stretch_reminder_interval_min,
            snoozeDurationMin: user.preferences.snooze_duration_min,
            soundEnabled: user.preferences.sound_enabled,
          }
        : null,
    };

    return true;
  }
}

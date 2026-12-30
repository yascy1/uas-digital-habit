import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, type User, type UserPreference } from '@prisma/client';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthenticatedUser, JwtPayload } from './auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private serializeUser(
    user: User & { preferences: UserPreference | null },
  ): AuthenticatedUser {
    return {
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
  }

  private async signToken(userId: string, email: string): Promise<string> {
    const payload: JwtPayload = { sub: userId, email };
    return this.jwtService.signAsync(payload);
  }

  async register(
    dto: RegisterDto,
  ): Promise<{ token: string; user: AuthenticatedUser }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const fullName = dto.fullName.trim();

    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id_user: true },
    });

    if (existing) {
      throw new ConflictException(
        'Email sudah terdaftar. Silakan gunakan email lain atau masuk.',
      );
    }

    const passwordHash = await argon2.hash(dto.password);

    // Atomic transaction: create user + default user_preferences (BR-01.3)
    let createdUser: User & { preferences: UserPreference };
    try {
      createdUser = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            full_name: fullName,
            email: normalizedEmail,
            password_hash: passwordHash,
            avatar_url: null,
            banner_theme: 'blue',
          },
        });

        const preferences = await tx.userPreference.create({
          data: {
            id_user: user.id_user,
            daily_target_enabled: false,
            daily_target_minutes: null,
            eye_reminder_enabled: true,
            eye_reminder_interval_min: 20,
            stretch_reminder_enabled: true,
            stretch_reminder_interval_min: 45,
            snooze_duration_min: 5,
            sound_enabled: true,
          },
        });

        return { ...user, preferences };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email sudah terdaftar. Silakan gunakan email lain atau masuk.',
        );
      }
      throw error;
    }

    const token = await this.signToken(createdUser.id_user, createdUser.email);
    return {
      token,
      user: this.serializeUser(createdUser),
    };
  }

  async login(
    dto: LoginDto,
  ): Promise<{ token: string; user: AuthenticatedUser }> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { preferences: true },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const passwordMatches = await argon2.verify(
      user.password_hash,
      dto.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const token = await this.signToken(user.id_user, user.email);
    return {
      token,
      user: this.serializeUser(user),
    };
  }
}

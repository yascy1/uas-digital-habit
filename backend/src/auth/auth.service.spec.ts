import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as argon2 from 'argon2';
import { vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    userPreference: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const mockJwtService = {
    signAsync: vi.fn().mockResolvedValue('mock-jwt-token'),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
  });

  it('registers a new user with hashed password and default user_preferences in a transaction', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.$transaction.mockImplementation(
      async (cb: (tx: typeof mockPrisma) => Promise<unknown>) => cb(mockPrisma),
    );
    mockPrisma.user.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id_user: 'user-uuid-1',
        ...data,
        created_at: new Date(),
        updated_at: new Date(),
      }),
    );
    mockPrisma.userPreference.create.mockImplementation(
      async ({ data }: { data: Record<string, unknown> }) => ({
        id_preference: 'pref-uuid-1',
        ...data,
        updated_at: new Date(),
      }),
    );

    const result = await authService.register({
      fullName: 'Anastasia Putri',
      email: 'Anastasia@Example.com',
      password: 'Password123!',
    });

    expect(result.token).toBe('mock-jwt-token');
    expect(result.user.email).toBe('anastasia@example.com');
    expect(result.user.preferences?.dailyTargetEnabled).toBe(false);
    expect(result.user.preferences?.eyeReminderIntervalMin).toBe(20);
    expect(result.user.preferences?.stretchReminderIntervalMin).toBe(45);
    const savedHash = mockPrisma.user.create.mock.calls[0][0].data
      .password_hash as string;
    expect(savedHash).not.toBe('Password123!');
    expect(await argon2.verify(savedHash, 'Password123!')).toBe(true);
  });

  it('throws ConflictException when registering an existing email', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id_user: 'existing-id' });

    await expect(
      authService.register({
        fullName: 'Duplicate User',
        email: 'demo@digitalhabit.app',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in with valid credentials and rejects wrong password', async () => {
    const hash = await argon2.hash('Password123!');
    mockPrisma.user.findUnique.mockResolvedValue({
      id_user: 'user-uuid-1',
      full_name: 'Mahasiswa Demo',
      email: 'demo@digitalhabit.app',
      password_hash: hash,
      avatar_url: null,
      banner_theme: 'blue',
      created_at: new Date(),
      updated_at: new Date(),
      preferences: {
        id_preference: 'pref-1',
        id_user: 'user-uuid-1',
        daily_target_enabled: false,
        daily_target_minutes: null,
        eye_reminder_enabled: true,
        eye_reminder_interval_min: 20,
        stretch_reminder_enabled: true,
        stretch_reminder_interval_min: 45,
        snooze_duration_min: 5,
        sound_enabled: true,
        updated_at: new Date(),
      },
    });

    const ok = await authService.login({
      email: 'DEMO@digitalhabit.app',
      password: 'Password123!',
    });
    expect(ok.token).toBe('mock-jwt-token');
    expect(ok.user.email).toBe('demo@digitalhabit.app');

    await expect(
      authService.login({
        email: 'demo@digitalhabit.app',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});

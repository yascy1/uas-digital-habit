import 'dotenv/config';
import {
  EntryMethod,
  PrismaClient,
  ReminderResponseStatus,
  ReminderType,
  SessionStatus,
} from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

// Deterministic UUIDs so running seed multiple times stays strictly idempotent
const IDS = {
  demoUser: '11111111-1111-4111-8111-111111111101',
  demoPref: '11111111-1111-4111-8111-111111111102',
  actTimerToday: '22222222-2222-4222-8222-222222222201',
  actManualToday: '22222222-2222-4222-8222-222222222202',
  actTimer2DaysAgo: '22222222-2222-4222-8222-222222222203',
  actManual3DaysAgo: '22222222-2222-4222-8222-222222222204',
  actTimer5DaysAgo: '22222222-2222-4222-8222-222222222205',
  actManual10DaysAgo: '22222222-2222-4222-8222-222222222206',
  rem1: '33333333-3333-4333-8333-333333333301',
  rem2: '33333333-3333-4333-8333-333333333302',
  rem3: '33333333-3333-4333-8333-333333333303',
  rem4: '33333333-3333-4333-8333-333333333304',
  checkin1: '44444444-4444-4444-8444-444444444401',
  checkin2: '44444444-4444-4444-8444-444444444402',
  checkin3: '44444444-4444-4444-8444-444444444403',
  assessment1: '55555555-5555-4555-8555-555555555501',
} as const;

function dateOnlyDaysAgo(daysAgo: number): Date {
  const now = new Date();
  const local = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysAgo,
  );
  return new Date(
    Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()),
  );
}

function dateTimeDaysAgo(
  daysAgo: number,
  hourLocal: number,
  minuteLocal = 0,
): Date {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysAgo,
    hourLocal,
    minuteLocal,
    0,
    0,
  );
}

async function main() {
  const demoEmail = 'demo@digitalhabit.app';
  const passwordHash = await argon2.hash('Password123!');

  // 1. Demo User (users)
  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      full_name: 'Mahasiswa Demo',
      banner_theme: 'blue',
    },
    create: {
      id_user: IDS.demoUser,
      full_name: 'Mahasiswa Demo',
      email: demoEmail,
      password_hash: passwordHash,
      avatar_url: null,
      banner_theme: 'blue',
    },
  });

  // 2. Default User Preferences (user_preferences — BR-01.3 & BR-08.6)
  await prisma.userPreference.upsert({
    where: { id_user: user.id_user },
    update: {},
    create: {
      id_preference: IDS.demoPref,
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

  // 3. Screen Activities (MANUAL & TIMER spread across today, weekly, monthly)
  const activities = [
    {
      id_activity: IDS.actTimerToday,
      id_user: user.id_user,
      entry_method: EntryMethod.TIMER,
      session_status: SessionStatus.COMPLETED,
      category: 'BELAJAR_KERJA',
      device: 'LAPTOP',
      activity_date: dateOnlyDaysAgo(0),
      started_at: dateTimeDaysAgo(0, 9, 0),
      ended_at: dateTimeDaysAgo(0, 10, 40),
      paused_at: null,
      last_heartbeat_at: dateTimeDaysAgo(0, 10, 40),
      paused_seconds: 600, // 10 min pause -> 90 min net = 5400s
      duration_seconds: 5400,
      notes: 'Mengerjakan tugas pemrograman web dan review PRD.',
    },
    {
      id_activity: IDS.actManualToday,
      id_user: user.id_user,
      entry_method: EntryMethod.MANUAL,
      session_status: SessionStatus.COMPLETED,
      category: 'MEDIA_SOSIAL',
      device: 'SMARTPHONE',
      activity_date: dateOnlyDaysAgo(0),
      started_at: null,
      ended_at: null,
      paused_at: null,
      last_heartbeat_at: null,
      paused_seconds: 0,
      duration_seconds: 1800, // 30m
      notes: 'Cek grup kelas dan linimasa singkat.',
    },
    {
      id_activity: IDS.actTimer2DaysAgo,
      id_user: user.id_user,
      entry_method: EntryMethod.TIMER,
      session_status: SessionStatus.COMPLETED,
      category: 'BELAJAR_KERJA',
      device: 'DESKTOP_PC',
      activity_date: dateOnlyDaysAgo(2),
      started_at: dateTimeDaysAgo(2, 14, 0),
      ended_at: dateTimeDaysAgo(2, 16, 5),
      paused_at: null,
      last_heartbeat_at: dateTimeDaysAgo(2, 16, 5),
      paused_seconds: 300, // 5 min pause -> 120 min net = 7200s
      duration_seconds: 7200,
      notes: 'Implementasi ERD dan desain diagram BPMN.',
    },
    {
      id_activity: IDS.actManual3DaysAgo,
      id_user: user.id_user,
      entry_method: EntryMethod.MANUAL,
      session_status: SessionStatus.COMPLETED,
      category: 'HIBURAN',
      device: 'TABLET',
      activity_date: dateOnlyDaysAgo(3),
      started_at: null,
      ended_at: null,
      paused_at: null,
      last_heartbeat_at: null,
      paused_seconds: 0,
      duration_seconds: 2700, // 45m
      notes: 'Menonton video dokumenter teknologi.',
    },
    {
      id_activity: IDS.actTimer5DaysAgo,
      id_user: user.id_user,
      entry_method: EntryMethod.TIMER,
      session_status: SessionStatus.COMPLETED,
      category: 'GAMING',
      device: 'LAPTOP',
      activity_date: dateOnlyDaysAgo(5),
      started_at: dateTimeDaysAgo(5, 19, 0),
      ended_at: dateTimeDaysAgo(5, 20, 15),
      paused_at: null,
      last_heartbeat_at: dateTimeDaysAgo(5, 20, 15),
      paused_seconds: 0,
      duration_seconds: 4500, // 1j 15m
      notes: 'Bermain game santai akhir pekan.',
    },
    {
      id_activity: IDS.actManual10DaysAgo,
      id_user: user.id_user,
      entry_method: EntryMethod.MANUAL,
      session_status: SessionStatus.COMPLETED,
      category: 'LAINNYA',
      device: 'SMARTPHONE',
      activity_date: dateOnlyDaysAgo(10),
      started_at: null,
      ended_at: null,
      paused_at: null,
      last_heartbeat_at: null,
      paused_seconds: 0,
      duration_seconds: 1200, // 20m
      notes: 'Membaca artikel dan catatan perkuliahan.',
    },
  ];

  for (const act of activities) {
    await prisma.screenActivity.upsert({
      where: { id_activity: act.id_activity },
      update: {
        category: act.category,
        device: act.device,
        duration_seconds: act.duration_seconds,
        notes: act.notes,
      },
      create: act,
    });
  }

  // 4. Break Reminders (4 records across TIMER sessions -> meets >= 3 threshold)
  const reminders = [
    {
      id_reminder: IDS.rem1,
      id_activity: IDS.actTimerToday,
      reminder_type: ReminderType.EYE_20_20_20,
      triggered_at: dateTimeDaysAgo(0, 9, 20),
      responded_at: dateTimeDaysAgo(0, 9, 21),
      response_status: ReminderResponseStatus.COMPLETED,
    },
    {
      id_reminder: IDS.rem2,
      id_activity: IDS.actTimerToday,
      reminder_type: ReminderType.STRETCH,
      triggered_at: dateTimeDaysAgo(0, 9, 45),
      responded_at: dateTimeDaysAgo(0, 9, 46),
      response_status: ReminderResponseStatus.SNOOZED,
    },
    {
      id_reminder: IDS.rem3,
      id_activity: IDS.actTimer2DaysAgo,
      reminder_type: ReminderType.EYE_20_20_20,
      triggered_at: dateTimeDaysAgo(2, 14, 20),
      responded_at: dateTimeDaysAgo(2, 14, 21),
      response_status: ReminderResponseStatus.COMPLETED,
    },
    {
      id_reminder: IDS.rem4,
      id_activity: IDS.actTimer5DaysAgo,
      reminder_type: ReminderType.STRETCH,
      triggered_at: dateTimeDaysAgo(5, 19, 45),
      responded_at: dateTimeDaysAgo(5, 19, 46),
      response_status: ReminderResponseStatus.SKIPPED,
    },
  ];

  for (const rem of reminders) {
    await prisma.breakReminder.upsert({
      where: { id_reminder: rem.id_reminder },
      update: { response_status: rem.response_status },
      create: rem,
    });
  }

  // 5. Physical Comfort Check-ins (3 records, 1:0..1 -> meets >= 2 threshold)
  const checkins = [
    {
      id_checkin: IDS.checkin1,
      id_activity: IDS.actTimerToday,
      eye_discomfort: 1,
      neck_discomfort: 1,
      back_discomfort: 0,
      notes: 'Mata sedikit lelah setelah membaca spesifikasi panjang.',
      created_at: dateTimeDaysAgo(0, 10, 42),
    },
    {
      id_checkin: IDS.checkin2,
      id_activity: IDS.actTimer2DaysAgo,
      eye_discomfort: 2,
      neck_discomfort: 1,
      back_discomfort: 1,
      notes: 'Sesi cukup panjang, perlu tambah jeda peregangan.',
      created_at: dateTimeDaysAgo(2, 16, 8),
    },
    {
      id_checkin: IDS.checkin3,
      id_activity: IDS.actManual3DaysAgo,
      eye_discomfort: 0,
      neck_discomfort: 0,
      back_discomfort: 0,
      notes: 'Nyaman tanpa keluhan berarti.',
      created_at: dateTimeDaysAgo(3, 20, 0),
    },
  ];

  for (const ci of checkins) {
    await prisma.physicalComfortCheckin.upsert({
      where: { id_activity: ci.id_activity },
      update: {
        eye_discomfort: ci.eye_discomfort,
        neck_discomfort: ci.neck_discomfort,
        back_discomfort: ci.back_discomfort,
        notes: ci.notes,
      },
      create: ci,
    });
  }

  // 6. Ergonomic Self-Assessment (1 record, 6/8 applied_count matching booleans)
  await prisma.ergonomicAssessment.upsert({
    where: { id_assessment: IDS.assessment1 },
    update: {},
    create: {
      id_assessment: IDS.assessment1,
      id_user: user.id_user,
      monitor_distance_ok: true,
      monitor_height_ok: false,
      back_support_ok: true,
      feet_flat_ok: true,
      shoulder_elbow_ok: true,
      room_lighting_ok: true,
      screen_brightness_ok: true,
      wrist_neutral_ok: false,
      applied_count: 6,
      notes: 'Perlu menambah stand laptop agar bagian atas layar sejajar mata dan wrist rest.',
      assessed_at: dateTimeDaysAgo(1, 11, 0),
    },
  });

  console.log('Seed completed successfully:');
  console.log(`- Demo account : ${demoEmail} / Password123!`);
  console.log(`- Preferences  : 1 default user_preferences`);
  console.log(`- Activities   : ${activities.length} screen_activities (3 TIMER, 3 MANUAL)`);
  console.log(`- Reminders    : ${reminders.length} break_reminders`);
  console.log(`- Check-ins    : ${checkins.length} physical_comfort_checkins`);
  console.log(`- Ergonomics   : 1 ergonomic_assessments (6/8)`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

-- CreateEnum
CREATE TYPE "EntryMethod" AS ENUM ('MANUAL', 'TIMER');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "ReminderType" AS ENUM ('EYE_20_20_20', 'STRETCH');

-- CreateEnum
CREATE TYPE "ReminderResponseStatus" AS ENUM ('COMPLETED', 'SNOOZED', 'SKIPPED', 'IGNORED');

-- CreateTable
CREATE TABLE "users" (
    "id_user" UUID NOT NULL,
    "full_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "avatar_url" TEXT,
    "banner_theme" VARCHAR(50) NOT NULL DEFAULT 'blue',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id_user")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id_preference" UUID NOT NULL,
    "id_user" UUID NOT NULL,
    "daily_target_enabled" BOOLEAN NOT NULL DEFAULT false,
    "daily_target_minutes" INTEGER,
    "eye_reminder_enabled" BOOLEAN NOT NULL DEFAULT true,
    "eye_reminder_interval_min" INTEGER NOT NULL DEFAULT 20,
    "stretch_reminder_enabled" BOOLEAN NOT NULL DEFAULT true,
    "stretch_reminder_interval_min" INTEGER NOT NULL DEFAULT 45,
    "snooze_duration_min" INTEGER NOT NULL DEFAULT 5,
    "sound_enabled" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id_preference")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id_token" UUID NOT NULL,
    "id_user" UUID NOT NULL,
    "token_hash" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "used_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id_token")
);

-- CreateTable
CREATE TABLE "screen_activities" (
    "id_activity" UUID NOT NULL,
    "id_user" UUID NOT NULL,
    "entry_method" "EntryMethod" NOT NULL,
    "session_status" "SessionStatus" NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "device" VARCHAR(50) NOT NULL,
    "activity_date" DATE NOT NULL,
    "started_at" TIMESTAMPTZ,
    "ended_at" TIMESTAMPTZ,
    "paused_at" TIMESTAMPTZ,
    "last_heartbeat_at" TIMESTAMPTZ,
    "paused_seconds" INTEGER NOT NULL DEFAULT 0,
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "screen_activities_pkey" PRIMARY KEY ("id_activity")
);

-- CreateTable
CREATE TABLE "break_reminders" (
    "id_reminder" UUID NOT NULL,
    "id_activity" UUID NOT NULL,
    "reminder_type" "ReminderType" NOT NULL,
    "triggered_at" TIMESTAMPTZ NOT NULL,
    "responded_at" TIMESTAMPTZ,
    "response_status" "ReminderResponseStatus" NOT NULL,

    CONSTRAINT "break_reminders_pkey" PRIMARY KEY ("id_reminder")
);

-- CreateTable
CREATE TABLE "physical_comfort_checkins" (
    "id_checkin" UUID NOT NULL,
    "id_activity" UUID NOT NULL,
    "eye_discomfort" SMALLINT NOT NULL,
    "neck_discomfort" SMALLINT NOT NULL,
    "back_discomfort" SMALLINT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "physical_comfort_checkins_pkey" PRIMARY KEY ("id_checkin")
);

-- CreateTable
CREATE TABLE "ergonomic_assessments" (
    "id_assessment" UUID NOT NULL,
    "id_user" UUID NOT NULL,
    "monitor_distance_ok" BOOLEAN NOT NULL,
    "monitor_height_ok" BOOLEAN NOT NULL,
    "back_support_ok" BOOLEAN NOT NULL,
    "feet_flat_ok" BOOLEAN NOT NULL,
    "shoulder_elbow_ok" BOOLEAN NOT NULL,
    "room_lighting_ok" BOOLEAN NOT NULL,
    "screen_brightness_ok" BOOLEAN NOT NULL,
    "wrist_neutral_ok" BOOLEAN NOT NULL,
    "applied_count" SMALLINT NOT NULL,
    "notes" TEXT,
    "assessed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ergonomic_assessments_pkey" PRIMARY KEY ("id_assessment")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_id_user_key" ON "user_preferences"("id_user");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_tokens_id_user_idx" ON "password_reset_tokens"("id_user");

-- CreateIndex
CREATE INDEX "screen_activities_id_user_activity_date_idx" ON "screen_activities"("id_user", "activity_date");

-- CreateIndex
CREATE INDEX "screen_activities_id_user_session_status_idx" ON "screen_activities"("id_user", "session_status");

-- CreateIndex
CREATE INDEX "break_reminders_id_activity_idx" ON "break_reminders"("id_activity");

-- CreateIndex
CREATE UNIQUE INDEX "physical_comfort_checkins_id_activity_key" ON "physical_comfort_checkins"("id_activity");

-- CreateIndex
CREATE INDEX "ergonomic_assessments_id_user_assessed_at_idx" ON "ergonomic_assessments"("id_user", "assessed_at");

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "screen_activities" ADD CONSTRAINT "screen_activities_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "break_reminders" ADD CONSTRAINT "break_reminders_id_activity_fkey" FOREIGN KEY ("id_activity") REFERENCES "screen_activities"("id_activity") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "physical_comfort_checkins" ADD CONSTRAINT "physical_comfort_checkins_id_activity_fkey" FOREIGN KEY ("id_activity") REFERENCES "screen_activities"("id_activity") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ergonomic_assessments" ADD CONSTRAINT "ergonomic_assessments_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

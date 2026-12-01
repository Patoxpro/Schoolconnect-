CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Role" AS ENUM ('admin', 'teacher', 'staff', 'student', 'parent');
CREATE TYPE "UserStatus" AS ENUM ('active', 'disabled', 'pending');
CREATE TYPE "ConversationType" AS ENUM ('direct', 'group', 'class', 'announcement');

CREATE TABLE "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "username" TEXT NOT NULL UNIQUE,
  "email" TEXT UNIQUE,
  "password_hash" TEXT NOT NULL,
  "role" "Role" NOT NULL,
  "display_name" TEXT NOT NULL,
  "locale" TEXT NOT NULL DEFAULT 'en',
  "status" "UserStatus" NOT NULL DEFAULT 'pending',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "last_login_at" TIMESTAMPTZ
);

CREATE TABLE "refresh_tokens" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "family_id" UUID NOT NULL,
  "token_hash" TEXT NOT NULL UNIQUE,
  "expires_at" TIMESTAMPTZ NOT NULL,
  "revoked_at" TIMESTAMPTZ,
  "user_agent" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX "refresh_tokens_user_family_idx" ON "refresh_tokens"("user_id", "family_id");

CREATE TABLE "settings" ("key" TEXT PRIMARY KEY, "value" JSONB NOT NULL);
CREATE TABLE "audit_log" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "actor_id" UUID REFERENCES "users"("id") ON DELETE SET NULL,
  "action" TEXT NOT NULL,
  "target_type" TEXT NOT NULL,
  "target_id" TEXT NOT NULL,
  "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "invites" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "code_hash" TEXT NOT NULL UNIQUE,
  "role" "Role" NOT NULL,
  "created_by" UUID NOT NULL,
  "expires_at" TIMESTAMPTZ NOT NULL,
  "used_by" UUID,
  "used_at" TIMESTAMPTZ
);

CREATE TABLE "classes" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "school_year" TEXT NOT NULL
);

CREATE TABLE "class_members" (
  "class_id" UUID NOT NULL REFERENCES "classes"("id") ON DELETE CASCADE,
  "user_id" UUID NOT NULL,
  "member_role" TEXT NOT NULL,
  PRIMARY KEY ("class_id", "user_id")
);

CREATE TABLE "student_guardians" (
  "student_id" UUID NOT NULL,
  "guardian_id" UUID NOT NULL,
  PRIMARY KEY ("student_id", "guardian_id")
);

CREATE TABLE "device_tokens" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "platform" TEXT NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "conversations" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "type" "ConversationType" NOT NULL,
  "name" TEXT,
  "class_id" UUID REFERENCES "classes"("id") ON DELETE SET NULL,
  "created_by" UUID NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "archived_at" TIMESTAMPTZ
);

CREATE TABLE "conversation_members" (
  "conversation_id" UUID NOT NULL REFERENCES "conversations"("id") ON DELETE CASCADE,
  "user_id" UUID NOT NULL,
  "member_role" TEXT NOT NULL,
  "last_read_message_id" TEXT,
  "muted_until" TIMESTAMPTZ,
  "joined_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY ("conversation_id", "user_id")
);

CREATE TABLE "messages" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversation_id" UUID NOT NULL REFERENCES "conversations"("id") ON DELETE CASCADE,
  "sender_id" UUID NOT NULL,
  "client_msg_id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "body" TEXT,
  "attachment_id" UUID,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "edited_at" TIMESTAMPTZ,
  "deleted_at" TIMESTAMPTZ,
  UNIQUE ("sender_id", "client_msg_id")
);
CREATE INDEX "messages_conversation_created_idx" ON "messages"("conversation_id", "created_at" DESC);

CREATE TABLE "attachments" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "uploader_id" UUID NOT NULL,
  "storage_path" TEXT NOT NULL,
  "mime" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "sha256" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE "calls" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "caller_id" UUID NOT NULL,
  "callee_id" UUID NOT NULL,
  "kind" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "answered_at" TIMESTAMPTZ,
  "ended_at" TIMESTAMPTZ,
  "end_reason" TEXT,
  "conversation_id" UUID
);

CREATE TABLE "privacy_policy_versions" (
  "version" INTEGER PRIMARY KEY,
  "text_en" TEXT NOT NULL,
  "text_fr" TEXT NOT NULL,
  "text_rw" TEXT NOT NULL,
  "published_at" TIMESTAMPTZ NOT NULL
);

CREATE TABLE "location_consents" (
  "user_id" UUID PRIMARY KEY,
  "policy_version" INTEGER NOT NULL,
  "accepted_at" TIMESTAMPTZ NOT NULL,
  "withdrawn_at" TIMESTAMPTZ
);

CREATE TABLE "location_audit" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "event" TEXT NOT NULL,
  "at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE "positioning_samples" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "room_id" UUID NOT NULL,
  "device_class" TEXT NOT NULL,
  "features" JSONB NOT NULL,
  "source" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "session_id" TEXT NOT NULL
);

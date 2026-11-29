import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('student', 'professor', 'admin');
  CREATE TYPE "public"."enum_game_rooms_status" AS ENUM('waiting', 'in_progress', 'finished');
  CREATE TYPE "public"."enum_game_rooms_settings_difficulty" AS ENUM('low', 'medium', 'high');
  CREATE TYPE "public"."enum_game_rooms_settings_first_activity" AS ENUM('dictation', 'sight_singing');
  CREATE TYPE "public"."enum_submissions_activity" AS ENUM('dictation', 'sight_singing');
  CREATE TYPE "public"."enum_submissions_status" AS ENUM('pending', 'done');
  CREATE TYPE "public"."enum_classroom_invitations_status" AS ENUM('pending', 'accepted', 'rejected');
  CREATE TYPE "public"."enum_imprecision_reports_kind" AS ENUM('evaluation', 'transcription');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'student' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "game_rooms_participants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"join_order" numeric NOT NULL,
  	"left" boolean DEFAULT false
  );
  
  CREATE TABLE "game_rooms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"host_id" integer NOT NULL,
  	"status" "enum_game_rooms_status" DEFAULT 'waiting' NOT NULL,
  	"current_round" numeric DEFAULT 0 NOT NULL,
  	"session_seed" varchar,
  	"settings_difficulty" "enum_game_rooms_settings_difficulty",
  	"settings_first_activity" "enum_game_rooms_settings_first_activity",
  	"settings_round_count" numeric,
  	"settings_tempo_bpm" numeric,
  	"settings_show_recordings" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"room_id" integer NOT NULL,
  	"round_number" numeric NOT NULL,
  	"player_id" integer NOT NULL,
  	"activity" "enum_submissions_activity" NOT NULL,
  	"status" "enum_submissions_status" DEFAULT 'pending' NOT NULL,
  	"received_melody" jsonb NOT NULL,
  	"received_from_id" integer,
  	"source_submission_id" integer,
  	"response" jsonb,
  	"evaluation" jsonb,
  	"recording_id" integer,
  	"submitted_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "classrooms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"teacher_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "classroom_invitations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"classroom_id" integer NOT NULL,
  	"user_id" integer NOT NULL,
  	"status" "enum_classroom_invitations_status" DEFAULT 'pending' NOT NULL,
  	"invited_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "imprecision_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"room_id" integer NOT NULL,
  	"submission_id" integer NOT NULL,
  	"kind" "enum_imprecision_reports_kind" NOT NULL,
  	"author_id" integer NOT NULL,
  	"explanation" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"game_rooms_id" integer,
  	"submissions_id" integer,
  	"media_id" integer,
  	"classrooms_id" integer,
  	"classroom_invitations_id" integer,
  	"imprecision_reports_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "game_rooms_participants" ADD CONSTRAINT "game_rooms_participants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "game_rooms_participants" ADD CONSTRAINT "game_rooms_participants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."game_rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "game_rooms" ADD CONSTRAINT "game_rooms_host_id_users_id_fk" FOREIGN KEY ("host_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_room_id_game_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."game_rooms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_player_id_users_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_received_from_id_users_id_fk" FOREIGN KEY ("received_from_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_source_submission_id_submissions_id_fk" FOREIGN KEY ("source_submission_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_recording_id_media_id_fk" FOREIGN KEY ("recording_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classrooms" ADD CONSTRAINT "classrooms_teacher_id_users_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classroom_invitations" ADD CONSTRAINT "classroom_invitations_classroom_id_classrooms_id_fk" FOREIGN KEY ("classroom_id") REFERENCES "public"."classrooms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classroom_invitations" ADD CONSTRAINT "classroom_invitations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "classroom_invitations" ADD CONSTRAINT "classroom_invitations_invited_by_id_users_id_fk" FOREIGN KEY ("invited_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "imprecision_reports" ADD CONSTRAINT "imprecision_reports_room_id_game_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."game_rooms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "imprecision_reports" ADD CONSTRAINT "imprecision_reports_submission_id_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "imprecision_reports" ADD CONSTRAINT "imprecision_reports_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_game_rooms_fk" FOREIGN KEY ("game_rooms_id") REFERENCES "public"."game_rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_submissions_fk" FOREIGN KEY ("submissions_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_classrooms_fk" FOREIGN KEY ("classrooms_id") REFERENCES "public"."classrooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_classroom_invitations_fk" FOREIGN KEY ("classroom_invitations_id") REFERENCES "public"."classroom_invitations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_imprecision_reports_fk" FOREIGN KEY ("imprecision_reports_id") REFERENCES "public"."imprecision_reports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "game_rooms_participants_order_idx" ON "game_rooms_participants" USING btree ("_order");
  CREATE INDEX "game_rooms_participants_parent_id_idx" ON "game_rooms_participants" USING btree ("_parent_id");
  CREATE INDEX "game_rooms_participants_user_idx" ON "game_rooms_participants" USING btree ("user_id");
  CREATE UNIQUE INDEX "game_rooms_code_idx" ON "game_rooms" USING btree ("code");
  CREATE INDEX "game_rooms_host_idx" ON "game_rooms" USING btree ("host_id");
  CREATE INDEX "game_rooms_updated_at_idx" ON "game_rooms" USING btree ("updated_at");
  CREATE INDEX "game_rooms_created_at_idx" ON "game_rooms" USING btree ("created_at");
  CREATE INDEX "submissions_room_idx" ON "submissions" USING btree ("room_id");
  CREATE INDEX "submissions_player_idx" ON "submissions" USING btree ("player_id");
  CREATE INDEX "submissions_received_from_idx" ON "submissions" USING btree ("received_from_id");
  CREATE INDEX "submissions_source_submission_idx" ON "submissions" USING btree ("source_submission_id");
  CREATE INDEX "submissions_recording_idx" ON "submissions" USING btree ("recording_id");
  CREATE INDEX "submissions_updated_at_idx" ON "submissions" USING btree ("updated_at");
  CREATE INDEX "submissions_created_at_idx" ON "submissions" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "classrooms_teacher_idx" ON "classrooms" USING btree ("teacher_id");
  CREATE INDEX "classrooms_updated_at_idx" ON "classrooms" USING btree ("updated_at");
  CREATE INDEX "classrooms_created_at_idx" ON "classrooms" USING btree ("created_at");
  CREATE INDEX "classroom_invitations_classroom_idx" ON "classroom_invitations" USING btree ("classroom_id");
  CREATE INDEX "classroom_invitations_user_idx" ON "classroom_invitations" USING btree ("user_id");
  CREATE INDEX "classroom_invitations_invited_by_idx" ON "classroom_invitations" USING btree ("invited_by_id");
  CREATE INDEX "classroom_invitations_updated_at_idx" ON "classroom_invitations" USING btree ("updated_at");
  CREATE INDEX "classroom_invitations_created_at_idx" ON "classroom_invitations" USING btree ("created_at");
  CREATE INDEX "imprecision_reports_room_idx" ON "imprecision_reports" USING btree ("room_id");
  CREATE INDEX "imprecision_reports_submission_idx" ON "imprecision_reports" USING btree ("submission_id");
  CREATE INDEX "imprecision_reports_author_idx" ON "imprecision_reports" USING btree ("author_id");
  CREATE INDEX "imprecision_reports_updated_at_idx" ON "imprecision_reports" USING btree ("updated_at");
  CREATE INDEX "imprecision_reports_created_at_idx" ON "imprecision_reports" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_game_rooms_id_idx" ON "payload_locked_documents_rels" USING btree ("game_rooms_id");
  CREATE INDEX "payload_locked_documents_rels_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("submissions_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_classrooms_id_idx" ON "payload_locked_documents_rels" USING btree ("classrooms_id");
  CREATE INDEX "payload_locked_documents_rels_classroom_invitations_id_idx" ON "payload_locked_documents_rels" USING btree ("classroom_invitations_id");
  CREATE INDEX "payload_locked_documents_rels_imprecision_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("imprecision_reports_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "game_rooms_participants" CASCADE;
  DROP TABLE "game_rooms" CASCADE;
  DROP TABLE "submissions" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "classrooms" CASCADE;
  DROP TABLE "classroom_invitations" CASCADE;
  DROP TABLE "imprecision_reports" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_game_rooms_status";
  DROP TYPE "public"."enum_game_rooms_settings_difficulty";
  DROP TYPE "public"."enum_game_rooms_settings_first_activity";
  DROP TYPE "public"."enum_submissions_activity";
  DROP TYPE "public"."enum_submissions_status";
  DROP TYPE "public"."enum_classroom_invitations_status";
  DROP TYPE "public"."enum_imprecision_reports_kind";`)
}

CREATE TABLE "pattern_review_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"pattern_id" text NOT NULL,
	"sentence_id" text NOT NULL,
	"result" "review_result" NOT NULL,
	"box_after" integer NOT NULL,
	"occurred_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pattern_review_states" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"pattern_id" text NOT NULL,
	"box" integer DEFAULT 1 NOT NULL,
	"due_date" date NOT NULL,
	"last_reviewed_on" date,
	"introduced_on" date NOT NULL,
	"total_reviews" integer DEFAULT 0 NOT NULL,
	"correct_streak" integer DEFAULT 0 NOT NULL,
	"next_position" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pattern_review_states_box_range" CHECK (box >= 1 AND box <= 6)
);
--> statement-breakpoint
CREATE TABLE "pattern_sentences" (
	"id" text PRIMARY KEY NOT NULL,
	"pattern_id" text NOT NULL,
	"position" integer NOT NULL,
	"en" text NOT NULL,
	"th" text NOT NULL,
	"slots" jsonb NOT NULL,
	"vocab_card_ids" jsonb NOT NULL,
	"scene" jsonb NOT NULL,
	CONSTRAINT "pattern_sentences_position_range" CHECK (position >= 1 AND position <= 6)
);
--> statement-breakpoint
CREATE TABLE "sentence_patterns" (
	"id" text PRIMARY KEY NOT NULL,
	"frame" text NOT NULL,
	"topic" text NOT NULL,
	"level" "vocab_level" NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pattern_review_logs" ADD CONSTRAINT "pattern_review_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_review_logs" ADD CONSTRAINT "pattern_review_logs_pattern_id_sentence_patterns_id_fk" FOREIGN KEY ("pattern_id") REFERENCES "public"."sentence_patterns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_review_logs" ADD CONSTRAINT "pattern_review_logs_sentence_id_pattern_sentences_id_fk" FOREIGN KEY ("sentence_id") REFERENCES "public"."pattern_sentences"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_review_states" ADD CONSTRAINT "pattern_review_states_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_review_states" ADD CONSTRAINT "pattern_review_states_pattern_id_sentence_patterns_id_fk" FOREIGN KEY ("pattern_id") REFERENCES "public"."sentence_patterns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pattern_sentences" ADD CONSTRAINT "pattern_sentences_pattern_id_sentence_patterns_id_fk" FOREIGN KEY ("pattern_id") REFERENCES "public"."sentence_patterns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pattern_review_logs_user_date_idx" ON "pattern_review_logs" USING btree ("user_id","occurred_on");--> statement-breakpoint
CREATE UNIQUE INDEX "pattern_review_states_user_pattern_idx" ON "pattern_review_states" USING btree ("user_id","pattern_id");--> statement-breakpoint
CREATE INDEX "pattern_review_states_user_due_idx" ON "pattern_review_states" USING btree ("user_id","due_date");--> statement-breakpoint
CREATE INDEX "pattern_review_states_user_introduced_idx" ON "pattern_review_states" USING btree ("user_id","introduced_on");--> statement-breakpoint
CREATE UNIQUE INDEX "pattern_sentences_pattern_position_idx" ON "pattern_sentences" USING btree ("pattern_id","position");
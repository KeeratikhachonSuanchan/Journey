CREATE TYPE "public"."vocab_test_result" AS ENUM('correct', 'wrong', 'dont_know');--> statement-breakpoint
CREATE TABLE "english_daily_rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"day" date NOT NULL,
	"plan" jsonb NOT NULL,
	"progress" jsonb NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "vocab_test_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"card_id" text NOT NULL,
	"first_result" "vocab_test_result" NOT NULL,
	"first_on" date NOT NULL,
	"last_result" "vocab_test_result" NOT NULL,
	"last_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "english_daily_rounds" ADD CONSTRAINT "english_daily_rounds_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vocab_test_results" ADD CONSTRAINT "vocab_test_results_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vocab_test_results" ADD CONSTRAINT "vocab_test_results_card_id_vocab_cards_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."vocab_cards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "english_daily_rounds_user_day_idx" ON "english_daily_rounds" USING btree ("user_id","day");--> statement-breakpoint
CREATE UNIQUE INDEX "vocab_test_results_user_card_idx" ON "vocab_test_results" USING btree ("user_id","card_id");
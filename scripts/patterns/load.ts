// Shared by the pattern scripts: env, the content file and a DB connection.
import { config } from "dotenv";
config({ path: ".env.local", override: true });

import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { eq, inArray, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { vocabCards } from "../../src/db/schema";
import { SEED_USER_ID } from "../../src/lib/currentUser";

export const PATTERNS_FILE = join(__dirname, "..", "..", "pattern-data", "patterns.json");
export const AUDIO_DIR = join(__dirname, "..", "..", "public", "audio", "patterns");

export function readPatterns(): unknown[] {
  return existsSync(PATTERNS_FILE) ? JSON.parse(readFileSync(PATTERNS_FILE, "utf-8")) : [];
}

export function connect() {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  return { client, db: drizzle(client) };
}

/** Catalog words plus this user's own — the words a sentence may be built on. */
export async function readCards(db: ReturnType<typeof connect>["db"]) {
  return db
    .select({
      id: vocabCards.id,
      word: vocabCards.word,
      meaning: vocabCards.meaning,
      level: vocabCards.level,
      source: vocabCards.source,
      oxford: vocabCards.oxford,
    })
    .from(vocabCards)
    .where(or(eq(vocabCards.userId, SEED_USER_ID), inArray(vocabCards.source, ["common"])));
}

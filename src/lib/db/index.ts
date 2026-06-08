// ============================================================
// DATABASE CONNECTION — src/db/index.ts
// ============================================================
// This file creates the connection between your app and Neon DB.
// Think of it like plugging a phone charger into the wall.
// You only set it up once, then use "db" everywhere in your app.
// ============================================================

import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Step 1: Create a connection using the DATABASE_URL from your .env.local file.
// neon() is like dialing a phone number to Neon's servers.
const sql = neon(process.env.DATABASE_URL!);

// Step 2: Wrap the connection with Drizzle ORM.
// Now "db" understands your schema and lets you write TypeScript
// instead of raw SQL queries.
// Example use: db.select().from(schema.users).where(...)
export const db = drizzle(sql, { schema });

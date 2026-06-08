// import { defineConfig } from "drizzle-kit";

// export default defineConfig({
//   // Where your database schema file lives
//   schema: "@/app/db/schema.ts",

//   // Where Drizzle will save the migration SQL files
//   out: "./src/db/migrations",

//   // We're using PostgreSQL (Neon is Postgres in the cloud)
//   dialect: "postgresql",

//   dbCredentials: {
//     // Uses the DATABASE_URL from your .env.local file
//     url: process.env.DATABASE_URL!,
//   },
// });

import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});

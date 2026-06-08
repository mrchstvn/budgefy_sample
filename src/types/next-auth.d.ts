// ============================================================
// TYPE EXTENSIONS — src/types/next-auth.d.ts
// ============================================================
// TypeScript doesn't know that "session.user" has an "id" field
// by default. This file ADDS that knowledge to TypeScript.
//
// The "declare module" syntax extends an existing type definition
// from the next-auth package — we're just adding our custom fields.
// ============================================================

import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;          // We add this — the database user ID
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;           // We add this too — stored in the JWT token
  }
}

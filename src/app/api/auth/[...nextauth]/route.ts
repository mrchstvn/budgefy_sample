// ============================================================
// NEXTAUTH API ROUTE — src/app/api/auth/[...nextauth]/route.ts
// ============================================================
// This file is the "doorbell" for all auth-related requests.
// The [...nextauth] folder name means it catches ALL routes
// that start with /api/auth/ — like:
//   /api/auth/signin
//   /api/auth/callback/google
//   /api/auth/signout
// NextAuth handles all of these automatically behind the scenes.
// ============================================================

import { handlers } from "@/lib/auth";

// Just export the GET and POST handlers that NextAuth provides.
// You don't need to write any logic here — NextAuth does it all.
export const { GET, POST } = handlers;

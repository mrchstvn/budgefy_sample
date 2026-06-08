// ============================================================
// MIDDLEWARE — src/middleware.ts
// ============================================================
// Middleware is like a security guard at the entrance of a building.
// Every single request to your app passes through here FIRST
// before reaching any page or API route.
//
// It checks: "Is this person logged in?"
// If yes → let them through to the dashboard pages.
// If no  → redirect them to the login page.
//
// This runs on the server BEFORE the page even loads,
// so users never see a flash of protected content.
// ============================================================

import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((request) => {
  const isLoggedIn = !!request.auth; // true if the user has a valid session
  const pathname = request.nextUrl.pathname;

  // Define which route groups need protection
  const isOnDashboard = pathname.startsWith("/dashboard") ||
    pathname.startsWith("/transactions") ||
    pathname.startsWith("/budget") ||
    pathname.startsWith("/debt-tracker") ||
    pathname.startsWith("/reports") ||
    pathname.startsWith("/settings");

  const isOnAuthPage = pathname === "/login" || pathname === "/register";

  // CASE 1: User is NOT logged in and trying to access a protected page
  // → Send them to the login page
  if (isOnDashboard && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // CASE 2: User IS logged in and trying to visit login/register
  // → Send them to the dashboard (they don't need to log in again)
  if (isOnAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // CASE 3: Everything else — let the request through
  return NextResponse.next();
});

// Tell Next.js which paths this middleware should run on.
// The negative lookahead (?!...) skips static files and Next.js internals
// so the middleware doesn't run on images, fonts, etc.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

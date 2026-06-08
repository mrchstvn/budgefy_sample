// ============================================================
// ROOT PAGE — src/app/page.tsx
// ============================================================
// This is the "/" route (just the domain, no path).
// We don't want a landing page yet — just redirect users:
//   • Logged in  → /dashboard
//   • Not logged in → /login
// The middleware handles most of this, but this is the fallback.
// ============================================================

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function RootPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}

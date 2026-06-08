// ============================================================
// DASHBOARD LAYOUT — src/app/(dashboard)/layout.tsx
// ============================================================
// This layout wraps ALL dashboard pages (dashboard, transactions,
// budget, debt-tracker, reports, settings).
// It adds the sidebar on the left and the main content area on the right.
//
// Think of it like a picture frame — the sidebar is the frame,
// and each page is a different picture inside the frame.
// ============================================================

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get the current session on the server side
  const session = await auth();

  // If somehow not logged in (middleware should catch this first),
  // redirect to login as a safety net
  if (!session?.user) {
    redirect("/login");
  }

  return (
    // flex = sidebar and content sit side by side
    <div className="flex min-h-screen bg-gray-50">

      {/* Left sidebar — pass user info so it can show name/avatar */}
      <Sidebar
        userName={session.user.name}
        userImage={session.user.image}
      />

      {/* Right side — the actual page content */}
      {/* flex-1 = take up all remaining horizontal space */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>

    </div>
  );
}

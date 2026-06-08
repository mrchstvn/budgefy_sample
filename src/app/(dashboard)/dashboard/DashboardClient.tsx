// ============================================================
// DASHBOARD CLIENT — src/app/(dashboard)/dashboard/DashboardClient.tsx
// ============================================================
// This is a thin "client island" inside the server-rendered dashboard.
// The dashboard page is a Server Component (runs on server, no hooks).
// But the "Add Transaction" button needs to trigger a Zustand modal.
// Zustand is a browser feature — so we need "use client" here.
//
// Pattern: Server Component renders data → passes button to this
// Client Component which handles the interaction.
// ============================================================

"use client";

import { useUIStore } from "@/store/ui-store";

export default function DashboardClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { openModal } = useUIStore();

  return (
    // Wrap whatever button is passed in and attach the click handler
    <div onClick={() => openModal("addTransaction")} className="cursor-pointer">
      {children}
    </div>
  );
}

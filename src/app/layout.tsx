// ============================================================
// ROOT LAYOUT — src/app/layout.tsx
// ============================================================
// This is the outermost shell of the entire app.
// Every single page is wrapped inside this component.
// Think of it as the frame of a house — walls are always there
// regardless of which room (page) you're in.
// ============================================================

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

// Load the Inter font from Google Fonts.
// Next.js downloads and self-hosts it automatically — no CDN needed.
const inter = Inter({ subsets: ["latin"] });

// Metadata shows up in browser tabs and search results
export const metadata: Metadata = {
  title: "Budgefy — Personal Budget Tracker",
  description: "Track your income, expenses, budgets, and debts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode; // "children" = whatever page is currently open
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* children = the actual page content that changes per route */}
        {children}

        {/* Toaster = the toast notification system (those pop-up messages).
            Position "top-right" means they appear in the top right corner.
            richColors = green for success, red for errors, etc. */}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}

// ============================================================
// SIDEBAR — src/components/layout/Sidebar.tsx
// ============================================================
// The left-side navigation bar that appears on all dashboard pages.
// Think of it like a TV remote — all the buttons to navigate
// between sections of the app.
// ============================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation"; // Tells us which page we're on
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  BadgeDollarSign,
  BarChart3,
  Settings,
  LogOut,
  Wallet,
} from "lucide-react";

// Define all the navigation links in one array.
// This makes it easy to add/remove items later.
const NAV_ITEMS = [
  { href: "/dashboard",     label: "Dashboard",    icon: LayoutDashboard },
  { href: "/transactions",  label: "Transactions", icon: ArrowLeftRight },
  { href: "/budget",        label: "Budget",       icon: PieChart },
  { href: "/debt-tracker",  label: "Debt Tracker", icon: BadgeDollarSign },
  { href: "/reports",       label: "Reports",      icon: BarChart3 },
  { href: "/settings",      label: "Settings",     icon: Settings },
];

interface SidebarProps {
  userName?: string | null;
  userImage?: string | null;
}

export default function Sidebar({ userName, userImage }: SidebarProps) {
  // usePathname() returns the current URL path, e.g., "/dashboard"
  // We use it to highlight the active nav item
  const pathname = usePathname();

  return (
    <aside className="w-56 min-h-screen bg-white border-r border-gray-200 flex flex-col">

      {/* ── Logo / App Name ── */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-700 rounded-lg flex items-center justify-center">
            <Wallet className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg text-brand-800">Budgefy</span>
        </div>
      </div>

      {/* ── Navigation Links ── */}
      <nav className="flex-1 p-3 space-y-0.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          // isActive = true if we're currently on this page
          const isActive = pathname === href || pathname.startsWith(href + "/");

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                // Base styles for all nav items
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                // Active styles (dark green background)
                isActive
                  ? "bg-brand-700 text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* ── User Profile + Sign Out (at the bottom) ── */}
      <div className="p-3 border-t border-gray-100">
        {/* User avatar and name */}
        <div className="flex items-center gap-2 px-3 py-2 mb-1">
          {userImage ? (
            // If user has a profile pic (from Google), show it
            <img
              src={userImage}
              alt={userName ?? "User"}
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            // Otherwise show initials in a circle
            <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-xs font-bold text-brand-700">
              {userName?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <span className="text-sm font-medium text-gray-700 truncate">
            {userName ?? "User"}
          </span>
        </div>

        {/* Sign out button */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

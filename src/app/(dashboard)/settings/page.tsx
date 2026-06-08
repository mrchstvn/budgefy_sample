// ============================================================
// SETTINGS PAGE — src/app/(dashboard)/settings/page.tsx
// ============================================================
// User profile settings — update name and change password.
// ============================================================

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Wallet, Tag, User } from "lucide-react";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account</p>
      </div>

      {/* Quick links to sub-pages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 max-w-lg">
        <Link
          href="/settings/wallets"
          className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:bg-brand-50 transition group"
        >
          <div className="w-8 h-8 bg-brand-100 rounded-lg flex items-center justify-center">
            <Wallet className="w-4 h-4 text-brand-700" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Wallets</p>
            <p className="text-xs text-gray-400">Add, share, manage wallets</p>
          </div>
        </Link>

        <Link
          href="/settings/categories"
          className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:bg-brand-50 transition"
        >
          <div className="w-8 h-8 bg-brand-100 rounded-lg flex items-center justify-center">
            <Tag className="w-4 h-4 text-brand-700" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Categories</p>
            <p className="text-xs text-gray-400">Custom transaction categories</p>
          </div>
        </Link>
      </div>

      <SettingsClient user={session.user} />
    </div>
  );
}

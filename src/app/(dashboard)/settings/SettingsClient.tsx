// ============================================================
// SETTINGS CLIENT — src/app/(dashboard)/settings/SettingsClient.tsx
// ============================================================
// Handles the settings form interactions.
// ============================================================

"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getInitials } from "@/lib/utils";

interface User {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export default function SettingsClient({ user }: { user: User }) {
  const [name, setName] = useState(user.name ?? "");
  const [isSaving, setIsSaving] = useState(false);

  // Update profile name
  async function handleUpdateProfile() {
    if (!name.trim()) { toast.error("Name cannot be empty."); return; }
    setIsSaving(true);

    try {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) { toast.error("Failed to update."); return; }

      toast.success("Profile updated!");
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="max-w-lg space-y-6">

      {/* ── Profile Section ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Profile</h2>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-5">
          {user.image ? (
            <img src={user.image} alt="Profile" className="w-14 h-14 rounded-full object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-lg font-bold text-brand-700">
              {getInitials(user.name ?? "U")}
            </div>
          )}
          <div>
            <p className="font-medium text-gray-800">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>

        {/* Name input */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={user.email ?? ""}
              disabled
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
          </div>

          <button
            onClick={handleUpdateProfile}
            disabled={isSaving}
            className="w-full bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 transition disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* ── Account Info ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Account</h2>
        <div className="text-sm text-gray-500 space-y-1">
          <p>Sign-in method: {user.image ? "Google" : "Email & Password"}</p>
          <p className="text-xs text-gray-400 mt-2">
            To change your password, sign out and use &quot;Forgot password&quot; on the login page.
          </p>
        </div>
      </div>
    </div>
  );
}

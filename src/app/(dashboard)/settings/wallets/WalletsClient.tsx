// ============================================================
// WALLETS CLIENT — src/app/(dashboard)/settings/wallets/WalletsClient.tsx
// ============================================================
// Create wallets, delete them, and invite people to share them.
// ============================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, Trash2, Users, Share2 } from "lucide-react";
import { walletSchema, type WalletInput } from "@/lib/validations";
import { formatCurrency, cn } from "@/lib/utils";

interface WalletMember {
  userId: string;
  user: { id: string; name: string | null; email: string };
}

interface Wallet {
  id: string;
  name: string;
  currency: string;
  balance: string;
  color: string | null;
  isShared: boolean | null;
  members: WalletMember[];
}

interface Props { wallets: Wallet[]; }

// Available currency options
const CURRENCIES = ["PHP", "USD", "EUR", "JPY", "GBP", "SGD", "AUD"];

// Color presets for wallets
const COLOR_PRESETS = [
  "#1a6358", "#3b82f6", "#ef4444", "#f97316",
  "#a855f7", "#ec4899", "#10b981", "#6b7280",
];

export default function WalletsClient({ wallets }: Props) {
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [shareModal, setShareModal] = useState<string | null>(null); // walletId
  const [inviteEmail, setInviteEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<WalletInput>({
    resolver: zodResolver(walletSchema),
    defaultValues: { currency: "PHP", color: COLOR_PRESETS[0] },
  });

  // CREATE WALLET
  async function onCreateWallet(data: WalletInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/wallets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, color: selectedColor }),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error ?? "Failed to create wallet.");
        return;
      }

      toast.success("Wallet created!");
      reset();
      setShowCreateModal(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  // DELETE WALLET
  async function handleDeleteWallet(id: string, name: string) {
    if (!window.confirm(
      `Delete "${name}"? This will also delete ALL transactions in this wallet. This cannot be undone.`
    )) return;

    try {
      const response = await fetch(`/api/wallets/${id}`, { method: "DELETE" });
      if (!response.ok) { toast.error("Failed to delete wallet."); return; }
      toast.success("Wallet deleted.");
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    }
  }

  // INVITE MEMBER TO SHARED WALLET
  async function handleInvite(walletId: string) {
    if (!inviteEmail.trim()) { toast.error("Enter an email address."); return; }
    setIsLoading(true);

    try {
      const response = await fetch(`/api/wallets/${walletId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error ?? "Failed to invite.");
        return;
      }

      toast.success(result.message);
      setInviteEmail("");
      setShareModal(null);
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {/* ── Create Wallet Button ── */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition"
        >
          <Plus className="w-4 h-4" />
          New Wallet
        </button>
      </div>

      {/* ── Wallet Cards ── */}
      {wallets.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-400 text-sm">No wallets yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              {/* Color bar at the top */}
              <div
                className="h-1.5 rounded-full mb-4"
                style={{ backgroundColor: wallet.color ?? "#1a6358" }}
              />

              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{wallet.name}</h3>
                  <span className="text-xs text-gray-400">{wallet.currency}</span>
                </div>
                <div className="flex gap-1">
                  {/* Share button */}
                  <button
                    onClick={() => setShareModal(wallet.id)}
                    title="Share wallet"
                    className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded transition"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  {/* Delete button */}
                  <button
                    onClick={() => handleDeleteWallet(wallet.id, wallet.name)}
                    title="Delete wallet"
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Balance */}
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(parseFloat(wallet.balance ?? "0"), wallet.currency)}
              </p>

              {/* Members (if shared) */}
              {wallet.members.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Users className="w-3 h-3" />
                    <span>Shared with: {wallet.members.map((m) => m.user.name ?? m.user.email).join(", ")}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Create Wallet Modal ── */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowCreateModal(false); }}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">New Wallet</h2>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onCreateWallet)} className="p-5 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wallet Name</label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="e.g. GCash, BDO, Cash"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              {/* Currency */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                <select
                  {...register("currency")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Color picker */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_PRESETS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        setValue("color", color);
                      }}
                      className={cn(
                        "w-8 h-8 rounded-full transition-transform",
                        selectedColor === color && "ring-2 ring-offset-2 ring-gray-400 scale-110"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 disabled:opacity-50"
                >
                  {isLoading ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Share Wallet Modal ── */}
      {shareModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setShareModal(null); setInviteEmail(""); } }}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">Share Wallet</h2>
              <button onClick={() => { setShareModal(null); setInviteEmail(""); }}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-gray-500">
                Enter the email address of the person you want to share this wallet with.
                They must already have a Budgefy account.
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="gf@email.com"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setShareModal(null); setInviteEmail(""); }}
                  className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleInvite(shareModal)}
                  disabled={isLoading}
                  className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 disabled:opacity-50"
                >
                  {isLoading ? "Inviting..." : "Share"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

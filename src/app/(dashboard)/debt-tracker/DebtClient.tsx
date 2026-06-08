// ============================================================
// DEBT CLIENT — src/app/(dashboard)/debt-tracker/DebtClient.tsx
// ============================================================
// Interactive debt tracker: add debts, mark as paid, delete.
// ============================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, CheckCircle, Trash2 } from "lucide-react";
import { debtSchema, type DebtInput } from "@/lib/validations";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

interface Debt {
  id: string;
  type: "payable" | "receivable";
  personName: string;
  amount: string;
  currency: string;
  description: string | null;
  dueDate: string | Date | null;
  status: "active" | "paid";
  paidAt: string | Date | null;
}

interface Props {
  debts: Debt[];
  totalPayable: number;
  totalReceivable: number;
}

export default function DebtClient({ debts, totalPayable, totalReceivable }: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "paid">("active");

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DebtInput>({
    resolver: zodResolver(debtSchema),
    defaultValues: { type: "payable", currency: "PHP" },
  });

  async function onSubmit(data: DebtInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/debts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error ?? "Failed to save.");
        return;
      }

      toast.success("Debt added!");
      reset();
      setShowModal(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  // Mark a debt as paid
  async function handleMarkPaid(id: string) {
    try {
      const response = await fetch(`/api/debts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "paid" }),
      });

      if (!response.ok) { toast.error("Failed to update."); return; }

      toast.success("Marked as paid! 🎉");
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this debt record?")) return;
    try {
      await fetch(`/api/debts/${id}`, { method: "DELETE" });
      toast.success("Deleted.");
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    }
  }

  // Separate debts by status for display
  const filtered = debts.filter((d) => d.status === activeTab);
  const payables    = filtered.filter((d) => d.type === "payable");
  const receivables = filtered.filter((d) => d.type === "receivable");

  return (
    <div>
      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-orange-100 p-4">
          <p className="text-xs text-gray-500 mb-1">You Owe</p>
          <p className="text-xl font-bold text-orange-500">{formatCurrency(totalPayable)}</p>
        </div>
        <div className="bg-white rounded-xl border border-blue-100 p-4">
          <p className="text-xs text-gray-500 mb-1">Owed to You</p>
          <p className="text-xl font-bold text-blue-600">{formatCurrency(totalReceivable)}</p>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {(["active", "paid"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium capitalize transition",
                activeTab === tab
                  ? "bg-brand-700 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}>
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition"
        >
          <Plus className="w-4 h-4" />
          Add Debt
        </button>
      </div>

      {/* ── Two Columns: Payables | Receivables ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Payables (money you owe) */}
        <div>
          <h3 className="text-sm font-semibold text-orange-500 mb-3 flex items-center gap-1">
            💸 You Owe ({payables.length})
          </h3>
          <div className="space-y-2">
            {payables.length === 0 && (
              <p className="text-sm text-gray-400 py-4 text-center bg-white rounded-xl border border-gray-200">
                Nothing here 🎉
              </p>
            )}
            {payables.map((debt) => (
              <DebtCard
                key={debt.id}
                debt={debt}
                onMarkPaid={handleMarkPaid}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>

        {/* Receivables (money owed to you) */}
        <div>
          <h3 className="text-sm font-semibold text-blue-600 mb-3 flex items-center gap-1">
            💰 Owed to You ({receivables.length})
          </h3>
          <div className="space-y-2">
            {receivables.length === 0 && (
              <p className="text-sm text-gray-400 py-4 text-center bg-white rounded-xl border border-gray-200">
                No pending receivables
              </p>
            )}
            {receivables.map((debt) => (
              <DebtCard
                key={debt.id}
                debt={debt}
                onMarkPaid={handleMarkPaid}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Add Debt Modal ── */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">Add Debt</h2>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              {/* Type selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select {...register("type")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="payable">I owe someone (Payable)</option>
                  <option value="receivable">Someone owes me (Receivable)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Person&apos;s Name</label>
                <input {...register("personName")} type="text" placeholder="e.g. GF, Mama, Kuya"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                {errors.personName && <p className="text-red-500 text-xs mt-1">{errors.personName.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input {...register("amount")} type="number" step="0.01" placeholder="0.00"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select {...register("currency")}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                    {["PHP","USD","EUR","JPY","GBP","SGD","AUD"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input {...register("description")} type="text" placeholder="e.g. Electric bill advance"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input {...register("dueDate")} type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}
                  className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 disabled:opacity-50">
                  {isLoading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Individual Debt Card Component ────────────────────────────
function DebtCard({
  debt,
  onMarkPaid,
  onDelete,
}: {
  debt: Debt;
  onMarkPaid: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const isPaid = debt.status === "paid";
  const isOverdue = debt.dueDate && !isPaid && new Date(debt.dueDate) < new Date();

  return (
    <div className={cn(
      "bg-white rounded-xl border p-4",
      isOverdue ? "border-red-200" : "border-gray-200"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium text-gray-800 text-sm">{debt.personName}</p>
          {debt.description && (
            <p className="text-xs text-gray-400 mt-0.5">{debt.description}</p>
          )}
          {debt.dueDate && (
            <p className={cn(
              "text-xs mt-1",
              isOverdue ? "text-red-500 font-medium" : "text-gray-400"
            )}>
              {isOverdue ? "⚠ Overdue: " : "Due: "}
              {formatDate(new Date(debt.dueDate))}
            </p>
          )}
          {isPaid && debt.paidAt && (
            <p className="text-xs text-emerald-500 mt-1">
              ✓ Paid {formatDate(new Date(debt.paidAt))}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <p className={cn(
            "text-sm font-bold",
            debt.type === "payable" ? "text-orange-500" : "text-blue-600"
          )}>
            {formatCurrency(parseFloat(debt.amount), debt.currency)}
          </p>

          {!isPaid && (
            <div className="flex gap-1">
              <button
                onClick={() => onMarkPaid(debt.id)}
                title="Mark as paid"
                className="p-1 text-emerald-500 hover:bg-emerald-50 rounded transition"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(debt.id)}
                title="Delete"
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

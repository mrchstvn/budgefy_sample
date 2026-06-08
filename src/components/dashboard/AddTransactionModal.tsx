// ============================================================
// ADD TRANSACTION MODAL — src/components/dashboard/AddTransactionModal.tsx
// ============================================================
// A popup form to add a new transaction (income or expense).
// Appears when the user clicks "Add Transaction".
//
// ADD TRANSACTION FLOW:
// Step 1 → User clicks "Add Transaction" → modal opens
// Step 2 → User fills in: type, wallet, category, amount, date, description
// Step 3 → User clicks "Save"
// Step 4 → Zod validates the form on the client
// Step 5 → POST request sent to /api/transactions
// Step 6 → Server saves it and updates wallet balance
// Step 7 → Modal closes, success toast shows, page refreshes
// ============================================================

"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { X } from "lucide-react";
import { transactionSchema, type TransactionInput } from "@/lib/validations";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

// Type definitions for the data we fetch from the API
interface Wallet  { id: string; name: string; currency: string; }
interface Category { id: string; name: string; icon: string; type: "income" | "expense"; }

export default function AddTransactionModal() {
  const router = useRouter();
  const { activeModal, closeModal } = useUIStore();

  // Local state for wallets and categories (fetched from API)
  const [wallets, setWallets]       = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading]   = useState(false);

  const isOpen = activeModal === "addTransaction";

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",    // Default to expense (most common entry)
      date: new Date().toISOString().split("T")[0], // Today's date as "YYYY-MM-DD"
    },
  });

  // Watch the "type" field so we can filter categories by income/expense
  const selectedType = watch("type");

  // Filter categories to only show relevant ones based on selected type
  const filteredCategories = categories.filter((c) => c.type === selectedType);

  // Fetch wallets and categories when the modal opens
  useEffect(() => {
    if (!isOpen) return;

    async function fetchData() {
      // Fetch both at the same time using Promise.all for speed
      const [walletsRes, categoriesRes] = await Promise.all([
        fetch("/api/wallets"),
        fetch("/api/categories"),
      ]);
      setWallets(await walletsRes.json());
      setCategories(await categoriesRes.json());
    }

    fetchData();
  }, [isOpen]); // Re-fetch whenever the modal opens

  // ADD TRANSACTION STEP 3-7: Form submission handler
  async function onSubmit(data: TransactionInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error ?? "Failed to save transaction.");
        return;
      }

      toast.success("Transaction saved!");
      reset();        // Clear the form
      closeModal();   // Close the modal
      router.refresh(); // Refresh the page to show the new transaction
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  // Don't render anything if the modal is closed
  if (!isOpen) return null;

  return (
    // Backdrop: dark overlay behind the modal
    // Clicking the backdrop also closes the modal
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        // Only close if they clicked the backdrop itself, not the modal content
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      {/* Modal box */}
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Add Transaction</h2>
          <button
            onClick={closeModal}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">

          {/* Transaction Type Toggle (Income / Expense) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <div className="flex rounded-lg border border-gray-300 overflow-hidden">
              {(["expense", "income"] as const).map((type) => (
                <label
                  key={type}
                  className={cn(
                    "flex-1 text-center py-2 text-sm font-medium cursor-pointer transition-colors capitalize",
                    // Highlight the selected type
                    watch("type") === type
                      ? type === "income"
                        ? "bg-emerald-500 text-white"
                        : "bg-red-500 text-white"
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <input
                    {...register("type")}
                    type="radio"
                    value={type}
                    className="sr-only" // Hide the actual radio button visually
                  />
                  {type}
                </label>
              ))}
            </div>
          </div>

          {/* Wallet Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Wallet</label>
            <select
              {...register("walletId")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select a wallet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.name} ({w.currency})</option>
              ))}
            </select>
            {errors.walletId && (
              <p className="text-red-500 text-xs mt-1">{errors.walletId.message}</p>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <select
              {...register("categoryId")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">No category</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              {...register("amount")}
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.amount && (
              <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              {...register("date")}
              type="date"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.date && (
              <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
            )}
          </div>

          {/* Description (optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...register("description")}
              type="text"
              placeholder="e.g. Jollibee lunch"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 transition disabled:opacity-50"
            >
              {isLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

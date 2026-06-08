// ============================================================
// CATEGORIES CLIENT — src/app/(dashboard)/settings/categories/CategoriesClient.tsx
// ============================================================
// Displays all categories and allows creating custom ones.
// ============================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, Lock } from "lucide-react";
import { categorySchema, type CategoryInput } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string | null;
  type: "income" | "expense";
  userId: string | null;
}

interface Props {
  defaultCategories: Category[];
  customCategories: Category[];
}

const COLOR_PRESETS = [
  "#ef4444", "#f97316", "#eab308", "#10b981",
  "#3b82f6", "#a855f7", "#ec4899", "#6b7280",
];

export default function CategoriesClient({ defaultCategories, customCategories }: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);
  const [activeTab, setActiveTab] = useState<"income" | "expense">("expense");

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { type: "expense", color: COLOR_PRESETS[0] },
  });

  async function onSubmit(data: CategoryInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, color: selectedColor }),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error ?? "Failed to create category.");
        return;
      }

      toast.success("Category created!");
      reset();
      setShowModal(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  // Filter categories by the active tab
  const filteredDefaults = defaultCategories.filter((c) => c.type === activeTab);
  const filteredCustom   = customCategories.filter((c) => c.type === activeTab);

  return (
    <div>
      {/* ── Tab + Add Button ── */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {(["expense", "income"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium capitalize transition",
                activeTab === tab
                  ? "bg-brand-700 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition"
        >
          <Plus className="w-4 h-4" />
          Add Custom
        </button>
      </div>

      {/* ── Default Categories ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Lock className="w-3.5 h-3.5 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-500">Default Categories</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {filteredDefaults.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-50"
            >
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: cat.color ?? "#6b7280" }}
              />
              <span className="text-sm text-gray-700 truncate">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Custom Categories ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Your Custom Categories</h2>
        {filteredCustom.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">
            No custom {activeTab} categories yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {filteredCustom.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-100"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color ?? "#6b7280" }}
                />
                <span className="text-sm text-gray-700 truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Create Category Modal ── */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">New Category</h2>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="e.g. Pet Food"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  {...register("type")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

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

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 disabled:opacity-50"
                >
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

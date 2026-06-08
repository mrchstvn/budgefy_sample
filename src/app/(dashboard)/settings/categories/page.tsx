// ============================================================
// CATEGORIES PAGE — src/app/(dashboard)/settings/categories/page.tsx
// ============================================================
// Lets users see all categories (default + their custom ones)
// and add their own custom categories.
// Accessible at: /settings/categories
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq, or, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import CategoriesClient from "./CategoriesClient";

export default async function CategoriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Fetch both system defaults AND user's custom categories
  const allCategories = await db.query.categories.findMany({
    where: or(
      isNull(categories.userId),
      eq(categories.userId, session.user.id),
    ),
    orderBy: (c, { asc }) => [asc(c.type), asc(c.name)],
  });

  const defaultCats = allCategories.filter((c) => c.userId === null);
  const customCats = allCategories.filter((c) => c.userId !== null);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Default and custom transaction categories
        </p>
      </div>

      <CategoriesClient
        defaultCategories={defaultCats}
        customCategories={customCats}
      />
    </div>
  );
}

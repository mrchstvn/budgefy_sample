// ============================================================
// CATEGORIES API — src/app/api/categories/route.ts
// ============================================================
// GET  /api/categories → returns default + user's custom categories
// POST /api/categories → creates a new custom category
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { categorySchema } from "@/lib/validations";
import { eq, or, isNull } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Return BOTH:
  // 1. System-wide default categories (userId is null)
  // 2. This user's custom categories (userId matches)
  const userCategories = await db.query.categories.findMany({
    where: or(
      isNull(categories.userId), // Default categories
      eq(categories.userId, session.user.id), // User's custom categories
    ),
    orderBy: (categories, { asc }) => [asc(categories.name)],
  });

  return NextResponse.json(userCategories);
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = categorySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 },
      );
    }

    const [newCategory] = await db
      .insert(categories)
      .values({
        userId: session.user.id, // Link to the user so it's their custom category
        ...validated.data,
      })
      .returning();

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error("[CATEGORY POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

// ============================================================
// USER PROFILE API — src/app/api/user/profile/route.ts
// ============================================================
// PATCH /api/user/profile → update the user's display name
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
});

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const validated = updateProfileSchema.safeParse(body);

  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.errors[0].message },
      { status: 400 },
    );
  }

  await db
    .update(users)
    .set({ name: validated.data.name })
    .where(eq(users.id, session.user.id));

  return NextResponse.json({ message: "Profile updated" });
}

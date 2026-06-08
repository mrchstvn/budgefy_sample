// ============================================================
// REGISTER API — src/app/api/auth/register/route.ts
// ============================================================
// This handles the server side of user registration.
// When a user fills out the signup form and clicks "Register",
// the form sends a POST request to /api/auth/register.
// This file processes that request.
//
// REGISTER PROCESS FLOW:
// Step 1 → Browser sends name, email, password to this route
// Step 2 → Rate limiter checks: too many signups from this IP?
// Step 3 → Zod validates the data format
// Step 4 → Check if email is already taken
// Step 5 → Hash (scramble) the password with bcrypt
// Step 6 → Save the new user to the database
// Step 7 → Seed default categories for this new user
// Step 8 → Create a default wallet for the new user
// Step 9 → Return success to the browser
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, categories, wallets } from "@/lib/db/schema";
import { registerSchema } from "@/lib/validations";
import { registerRateLimiter } from "@/lib/rate-limit";
import { DEFAULT_CATEGORIES } from "@/lib/db/seed-categories";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    // ── REGISTER STEP 2: Rate Limit Check ──────────────────
    // Get the IP address of whoever is sending this request.
    // If they've sent too many requests recently, block them.
    const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
    const { success: withinLimit } = await registerRateLimiter.limit(ip);

    if (!withinLimit) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before trying again." },
        { status: 429 }, // 429 = "Too Many Requests" HTTP code
      );
    }

    // ── REGISTER STEP 3: Parse and Validate Input ──────────
    // request.json() reads the data the browser sent
    const body = await request.json();

    // Zod checks if the data matches our rules
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      // If validation fails, send back all the error messages
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }, // 400 = "Bad Request" HTTP code
      );
    }

    const { name, email, password } = validated.data;

    // ── REGISTER STEP 4: Check if Email Already Exists ─────
    // Look in the database for any user with this email
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }, // 409 = "Conflict" HTTP code
      );
    }

    // ── REGISTER STEP 5: Hash the Password ─────────────────
    // NEVER store plain text passwords in a database!
    // bcrypt.hash() scrambles the password into something like:
    // "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCsBdXVHFj..."
    // The "12" is the "salt rounds" — higher = more secure but slower.
    // 12 is a good balance for production.
    const hashedPassword = await bcrypt.hash(password, 12);

    // ── REGISTER STEP 6: Create the User in Database ───────
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email: email.toLowerCase(), // Always store emails in lowercase
        password: hashedPassword,
      })
      .returning({ id: users.id }); // Give back just the new user's ID

    // ── REGISTER STEP 7: Seed Default Categories ───────────
    // Add all the pre-built categories (Food, Transport, etc.)
    // so the user has something to work with right away.
    await db.insert(categories).values(
      DEFAULT_CATEGORIES.map((cat) => ({
        ...cat,
        userId: newUser.id, // Link each category to this new user
      })),
    );

    // ── REGISTER STEP 8: Create a Default Wallet ───────────
    // Every new user gets one wallet to start with.
    await db.insert(wallets).values({
      userId: newUser.id,
      name: "Main Wallet",
      currency: "PHP",
      icon: "wallet",
      color: "#1a6358",
    });

    // ── REGISTER STEP 9: Return Success ────────────────────
    return NextResponse.json(
      { message: "Account created successfully!" },
      { status: 201 }, // 201 = "Created" HTTP code
    );
  } catch (error) {
    // If anything unexpected goes wrong, log it on the server
    // and send a generic error to the browser (never expose internals)
    console.error("[REGISTER ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }, // 500 = "Internal Server Error" HTTP code
    );
  }
}

// ============================================================
// NEXTAUTH CONFIG — src/lib/auth.ts
// ============================================================
// This is the brain of your authentication system.
// It tells NextAuth:
//   1. How users can log in (Google + email/password)
//   2. Where to store session data (your Neon database)
//   3. What extra info to attach to the session
// ============================================================

import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import { users, accounts, sessions, verificationTokens } from "@/lib/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { loginSchema } from "@/lib/validations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // --- ADAPTER ---
  // Tells NextAuth to save sessions/accounts to YOUR Neon database.
  // Without this, sessions would be stored in memory and lost on restart.
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),

  // --- PROVIDERS ---
  // These are the login methods available to users.
  providers: [
    // PROVIDER 1: Google Login
    // When a user clicks "Sign in with Google", Google handles
    // the identity check and sends back: name, email, profile picture.
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // PROVIDER 2: Email + Password Login
    // This is the manual login — user types their email and password.
    // We check it ourselves against the database.
    Credentials({
      name: "credentials",

      // The fields that the login form will send
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // LOGIN PROCESS FLOW — Credentials Check
      // Step 1: This function runs when a user submits the login form.
      async authorize(credentials) {
        // Step 2: Validate the input format using Zod
        // (makes sure email looks like an email, password isn't empty, etc.)
        const validated = loginSchema.safeParse(credentials);
        if (!validated.success) return null;

        const { email, password } = validated.data;

        // Step 3: Look for the user in the database by email
        const user = await db.query.users.findFirst({
          where: eq(users.email, email),
        });

        // Step 4: If no user found, or they signed up with Google
        // (no password set), reject the login
        if (!user || !user.password) return null;

        // Step 5: Compare the password they typed with the hashed
        // password in the database. bcrypt.compare does this safely.
        // It's like checking a fingerprint — you don't un-scramble it,
        // you just check if it matches.
        const passwordsMatch = await bcrypt.compare(password, user.password);
        if (!passwordsMatch) return null;

        // Step 6: Login successful! Return the user object.
        // NextAuth will create a session and set a cookie on the browser.
        return user;
      },
    }),
  ],

  // --- SESSION STRATEGY ---
  // "jwt" means the session info is stored in an encrypted cookie
  // on the user's browser. No database lookup needed on every request.
  session: { strategy: "jwt" },

  // --- CUSTOM PAGES ---
  // Instead of NextAuth's default ugly login page, use your own.
  pages: {
    signIn: "/login",
    error: "/login",
  },

  // --- CALLBACKS ---
  // These functions run at specific moments during the auth process.
  // They let you customize what data goes into the session/token.
  callbacks: {
    // jwt callback: Runs when the JWT token is created or updated.
    // We add the user's database ID to the token so we can use it later.
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id; // Attach the database user ID to the token
      }
      return token;
    },

    // session callback: Runs when a session is accessed in your code.
    // We copy the ID from the token into the session object.
    // This means in any page you can call: session.user.id
    async session({ session, token }) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
});

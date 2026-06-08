// ============================================================
// REGISTER PAGE — src/app/(auth)/register/page.tsx
// ============================================================
// This is the frontend of the registration process.
// Users fill in their name, email, and password here.
//
// REGISTER PROCESS FLOW (Frontend):
// Step 1 → User visits /register and sees this form
// Step 2 → User fills in name, email, password, confirmPassword
// Step 3 → User clicks "Create Account"
// Step 4 → React Hook Form validates the inputs on the client side
//           (quick check before even hitting the server)
// Step 5 → Form sends a POST request to /api/auth/register
// Step 6 → Server responds with success or error
// Step 7 → On success: show toast + redirect to /login
//           On error: show the error message under the form
// ============================================================

"use client"; // This page uses browser features (forms, clicks) so it needs "use client"

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // React Hook Form setup:
  // register  → connects an input field to the form
  // handleSubmit → runs validation before calling our function
  // formState.errors → holds all validation error messages
  // zodResolver → tells RHF to use our Zod schema for validation
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  // REGISTER STEP 3-7: This runs when the form is submitted
  async function onSubmit(data: RegisterInput) {
    setIsLoading(true); // Show loading spinner on the button

    try {
      // REGISTER STEP 5: Send the form data to our API route
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      // REGISTER STEP 6: Check if the server returned an error
      if (!response.ok) {
        toast.error(result.error ?? "Registration failed.");
        return;
      }

      // REGISTER STEP 7: Success! Show a toast and go to login
      toast.success("Account created! Please log in.");
      router.push("/login");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false); // Always remove the loading spinner
    }
  }

  // Handler for Google sign-in button
  async function handleGoogleSignIn() {
    setIsLoading(true);
    // signIn("google") triggers the Google OAuth flow.
    // callbackUrl = where to go after Google confirms the identity.
    await signIn("google", { callbackUrl: "/dashboard" });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-semibold text-gray-900 mb-1">Create account</h2>
      <p className="text-gray-500 text-sm mb-6">Start tracking your money today</p>

      {/* ── Google Sign-In Button ── */}
      <button
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 mb-4"
      >
        {/* Google's SVG logo */}
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>

      {/* Divider line with "or" text */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-400">or</span>
        </div>
      </div>

      {/* ── Email/Password Form ── */}
      {/* handleSubmit wraps our onSubmit — it runs Zod validation first */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Name Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full name
          </label>
          {/* register("name") connects this input to React Hook Form */}
          <input
            {...register("name")}
            type="text"
            placeholder="Juan dela Cruz"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
          {/* Show error message if validation fails */}
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email address
          </label>
          <input
            {...register("email")}
            type="email"
            placeholder="juan@email.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            {...register("password")}
            type="password"
            placeholder="Min. 8 characters with a number"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm password
          </label>
          <input
            {...register("confirmPassword")}
            type="password"
            placeholder="Repeat your password"
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-brand-700 text-white rounded-lg px-4 py-2.5 text-sm font-semibold hover:bg-brand-800 transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {/* Show different text while loading */}
          {isLoading ? "Creating account..." : "Create account"}
        </button>
      </form>

      {/* Link to login page */}
      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-700 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

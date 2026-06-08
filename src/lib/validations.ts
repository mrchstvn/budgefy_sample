// ============================================================
// VALIDATION SCHEMAS — src/lib/validations.ts
// ============================================================
// Zod is like a strict bouncer at a club door.
// Before any data enters your app, Zod checks it's the right shape.
// Each "schema" below defines the rules for a specific form.
// ============================================================

import { z } from "zod";

// ============================================================
// AUTH SCHEMAS
// ============================================================

// Rules for the REGISTER form
export const registerSchema = z
  .object({
    // name: must be at least 2 characters
    name: z.string().min(2, "Name must be at least 2 characters"),

    // email: must look like a valid email address
    email: z.string().email("Please enter a valid email"),

    // password: at least 8 chars, must contain a number
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/\d/, "Password must contain at least one number"),

    // confirmPassword: must exist (we check it matches below)
    confirmPassword: z.string(),
  })
  // Custom rule: password and confirmPassword must match
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // Which field shows the error
  });

// Rules for the LOGIN form
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

// ============================================================
// WALLET SCHEMAS
// ============================================================
export const walletSchema = z.object({
  name: z.string().min(1, "Wallet name is required").max(50),
  currency: z.enum(["PHP", "USD", "EUR", "JPY", "GBP", "SGD", "AUD"]),
  icon: z.string().default("wallet"),
  color: z.string().default("#1a6358"),
  isShared: z.boolean().default(false),
});

// ============================================================
// TRANSACTION SCHEMAS
// ============================================================
export const transactionSchema = z.object({
  walletId: z.string().min(1, "Please select a wallet"),
  categoryId: z.string().optional(),
  type: z.enum(["income", "expense"]),
  // amount must be a string that looks like a positive number
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Amount must be a positive number",
  }),
  description: z.string().max(255).optional(),
  date: z.string().min(1, "Date is required"),
});

// ============================================================
// BUDGET SCHEMAS
// ============================================================
export const budgetSchema = z.object({
  categoryId: z.string().optional(), // null = overall budget
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Amount must be a positive number",
  }),
  month: z.number().min(1).max(12),
  year: z.number().min(2020).max(2100),
});

// ============================================================
// DEBT SCHEMAS
// ============================================================
export const debtSchema = z.object({
  type: z.enum(["payable", "receivable"]),
  personName: z.string().min(1, "Person name is required").max(100),
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Amount must be a positive number",
  }),
  currency: z.enum(["PHP", "USD", "EUR", "JPY", "GBP", "SGD", "AUD"]),
  description: z.string().max(255).optional(),
  dueDate: z.string().optional(),
});

// ============================================================
// CATEGORY SCHEMAS
// ============================================================
export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50),
  icon: z.string().default("tag"),
  color: z.string().default("#6b7280"),
  type: z.enum(["income", "expense"]),
});

// TypeScript types — auto-generated from the schemas above.
// These are used throughout the app for type safety.
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type WalletInput = z.infer<typeof walletSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
export type DebtInput = z.infer<typeof debtSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;

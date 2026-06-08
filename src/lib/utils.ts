// ============================================================
// UTILITIES — src/lib/utils.ts
// ============================================================
// Small helper functions used throughout the entire app.
// Think of these as your toolkit — grab what you need.
// ============================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

// cn() — Combines CSS class names intelligently.
// Tailwind sometimes has conflicting classes (e.g., "p-4" and "p-8").
// This function merges them and keeps only the last one.
// Usage: cn("p-4 text-red", condition && "text-blue") → "p-4 text-blue"
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// formatCurrency() — Formats a number as money with the right symbol.
// Example: formatCurrency(1234.5, "PHP") → "₱1,234.50"
export function formatCurrency(amount: number | string, currency = "PHP"): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;

  // Intl.NumberFormat is a built-in JavaScript tool for formatting numbers
  // based on a country's currency conventions
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(num);
}

// formatDate() — Formats a date into a readable string.
// Example: formatDate(new Date()) → "Dec 15, 2024"
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMM d, yyyy");
}

// getInitials() — Gets the first letter(s) from a name.
// Used for avatar placeholders when there's no profile picture.
// Example: getInitials("En Villaflor") → "EV"
export function getInitials(name: string): string {
  return name
    .split(" ")                // Split by space → ["En", "Villaflor"]
    .map((n) => n[0])          // Take first letter → ["E", "V"]
    .join("")                  // Join → "EV"
    .toUpperCase()
    .slice(0, 2);              // Max 2 letters
}

// getCurrentMonthYear() — Returns the current month and year as numbers.
// Used for budget queries. Example: { month: 12, year: 2024 }
export function getCurrentMonthYear() {
  const now = new Date();
  return {
    month: now.getMonth() + 1, // getMonth() returns 0-11, we want 1-12
    year: now.getFullYear(),
  };
}

// CURRENCY_SYMBOLS — A lookup table for currency symbols.
// Example: CURRENCY_SYMBOLS["PHP"] → "₱"
export const CURRENCY_SYMBOLS: Record<string, string> = {
  PHP: "₱",
  USD: "$",
  EUR: "€",
  JPY: "¥",
  GBP: "£",
  SGD: "S$",
  AUD: "A$",
};

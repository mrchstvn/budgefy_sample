// ============================================================
// RATE LIMITER — src/lib/rate-limit.ts
// ============================================================
// A rate limiter is like a speed bump on a road.
// It prevents bots from trying thousands of passwords per second.
// We use Upstash Redis (a fast cloud database) to count requests.
// ============================================================

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Connect to your Upstash Redis database using env variables
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Create the rate limiter:
// "sliding window" = counts requests over a rolling time period
// Rule: max 5 attempts per 15 minutes per IP address
export const loginRateLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  analytics: true,
  prefix: "budgefy:login", // Key prefix in Redis so it doesn't clash with other data
});

// Slightly more lenient for registration — 10 attempts per hour
export const registerRateLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  analytics: true,
  prefix: "budgefy:register",
});

import type { AIRenderPart } from "parts-parser";

/** Simulates a realistic AI response that interleaves text and code. */
export const mixedParts: AIRenderPart[] = [
  {
    type: "text",
    id: "mixed-intro",
    content: `## Building a Rate Limiter in TypeScript

A **rate limiter** controls how frequently a function can be called. Here's a minimal, production-ready implementation using a sliding window algorithm.

### Why sliding window?

The sliding window approach is preferred over fixed buckets because it eliminates burst traffic at window boundaries — a common pitfall with simpler implementations.`,
  },
  {
    type: "code",
    id: "mixed-code-1",
    language: "typescript",
    filename: "src/rate-limiter.ts",
    code: `interface RateLimiterOptions {
  /** Maximum number of calls allowed within the window. */
  limit: number;
  /** Window duration in milliseconds. */
  windowMs: number;
}

export class RateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private timestamps: number[] = [];

  constructor({ limit, windowMs }: RateLimiterOptions) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  /** Returns true if the call is allowed, false if rate-limited. */
  check(): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Evict timestamps outside the current window
    this.timestamps = this.timestamps.filter((t) => t > windowStart);

    if (this.timestamps.length >= this.limit) return false;

    this.timestamps.push(now);
    return true;
  }

  /** Remaining calls allowed in the current window. */
  get remaining(): number {
    const now = Date.now();
    const active = this.timestamps.filter((t) => t > now - this.windowMs);
    return Math.max(0, this.limit - active.length);
  }
}`,
  },
  {
    type: "text",
    id: "mixed-middle",
    content: `### Usage

Create a limiter and call \`.check()\` before performing the guarded operation:`,
  },
  {
    type: "code",
    id: "mixed-code-2",
    language: "typescript",
    filename: "src/api-client.ts",
    code: `import { RateLimiter } from "./rate-limiter";

const limiter = new RateLimiter({ limit: 10, windowMs: 1_000 });

async function fetchWithLimit(url: string): Promise<Response> {
  if (!limiter.check()) {
    throw new Error(
      \`Rate limit exceeded. \${limiter.remaining} calls remaining.\`,
    );
  }
  return fetch(url);
}`,
  },
  {
    type: "text",
    id: "mixed-outro",
    content: `### Key properties

| Property | Value |
|---|---|
| Algorithm | Sliding window |
| Time complexity | O(n) per check |
| Space complexity | O(limit) |
| Thread safety | Single-threaded (JS) |

> For distributed systems, replace the in-memory \`timestamps\` array with a Redis sorted set using \`ZADD\` + \`ZRANGEBYSCORE\`.`,
  },
];

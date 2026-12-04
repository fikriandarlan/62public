import type { MiddlewareHandler } from "hono";

export function rateLimit(
  limit = 60,
  windowMs = 60000
): MiddlewareHandler {
  let count = 0;
  let resetAt = Date.now() + windowMs;

  return async (c, next) => {
    const now = Date.now();

    if (now >= resetAt) {
      count = 0;
      resetAt = now + windowMs;
    }

    c.header("X-RateLimit-Limit", String(limit));
    c.header(
      "X-RateLimit-Remaining",
      String(Math.max(0, limit - count - 1))
    );

    if (count >= limit) {
      c.header(
        "Retry-After",
        String(Math.ceil((resetAt - now) / 1000))
      );

      return c.json({
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later."
        }
      }, 429);
    }

    count++;
    await next();
  };
}

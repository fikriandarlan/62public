import { describe, it, expect, vi } from "vitest";
import { guardUpstream } from "../src/core/upstream-limit.js";

describe("Upstream rate limiting", () => {
  it("blocks excessive BMKG requests", () => {
    const url = "https://data.bmkg.go.id/example";

    for (let i = 0; i < 30; i++) {
      expect(() => guardUpstream(url)).not.toThrow();
    }

    expect(() => guardUpstream(url)).toThrow(
      "Upstream request limit exceeded"
    );
  });

  it("allows requests after the rolling window", () => {
    vi.useFakeTimers();

    try {
      const url = "https://example.com/data";

      for (let i = 0; i < 20; i++) {
        guardUpstream(url);
      }

      expect(() => guardUpstream(url)).toThrow();

      vi.advanceTimersByTime(60001);

      expect(() => guardUpstream(url)).not.toThrow();
    } finally {
      vi.useRealTimers();
    }
  });
});

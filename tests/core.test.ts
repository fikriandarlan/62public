import { describe, it, expect, vi, afterEach } from "vitest";
import { z } from "zod";

import {
  MemoryCache,
  createResponse,
  validateData,
  fetchJson,
  PublicDataError
} from "../src/index.js";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Core Library", () => {
  it("stores and retrieves cached data", () => {
    const cache = new MemoryCache<string>();
    cache.set("key", "value");
    expect(cache.get("key")).toBe("value");
  });

  it("expires cached data", () => {
    vi.useFakeTimers();
    const cache = new MemoryCache<string>();
    cache.set("key", "value", 100);
    vi.advanceTimersByTime(101);
    expect(cache.get("key")).toBeUndefined();
  });

  it("clears cached data", () => {
    const cache = new MemoryCache<string>();
    cache.set("key", "value");
    cache.clear();
    expect(cache.get("key")).toBeUndefined();
  });

  it("creates standardized responses", () => {
    const result = createResponse("BMKG", { magnitude: 5.2 });
    expect(result.success).toBe(true);
    expect(result.source).toBe("BMKG");
    expect(result.data.magnitude).toBe(5.2);
  });

  it("validates correct data", () => {
    expect(validateData(z.string(), "BMKG")).toBe("BMKG");
  });

  it("rejects invalid data", () => {
    expect(() => validateData(z.number(), "invalid"))
      .toThrow(PublicDataError);
  });

  it("fetches JSON data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }))
    ));

    await expect(fetchJson("https://example.com"))
      .resolves.toEqual({ success: true });
  });

  it("rejects HTTP errors without unnecessary retries", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(null, { status: 404 })
    );

    vi.stubGlobal("fetch", mockFetch);

    await expect(fetchJson("https://example.com"))
      .rejects.toMatchObject({ status: 404 });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

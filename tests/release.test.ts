import { describe, it, expect, vi, afterEach } from "vitest";
import { Hono } from "hono";
import { rateLimit } from "../src/api/middleware/rate-limit.js";
import { krl } from "../src/index.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Release validation", () => {
  it("enforces request limits", async () => {
    const app = new Hono();

    app.use("*", rateLimit(2, 60000));
    app.get("/", c => c.json({ success: true }));

    expect((await app.request("/")).status).toBe(200);
    expect((await app.request("/")).status).toBe(200);

    const blocked = await app.request("/");

    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).not.toBeNull();
  });

  it("resets request limits", async () => {
    vi.useFakeTimers();

    const app = new Hono();

    app.use("*", rateLimit(1, 60000));
    app.get("/", c => c.json({ success: true }));

    expect((await app.request("/")).status).toBe(200);
    expect((await app.request("/")).status).toBe(429);

    vi.advanceTimersByTime(60001);

    expect((await app.request("/")).status).toBe(200);
  });

  it("validates and normalizes KRL stations", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({
        data: [{
          id: "KCI-AC",
          name: "Ancol",
          officialName: "ANCOL",
          code: "AC",
          regionCode: "CGK",
          operator: "KCI",
          lines: ["KCI:TP"],
          latitude: -6.128,
          longitude: 106.8451,
          score: 19
        }]
      }), { status: 200 }));

    const result = await krl.getStations();

    expect(result.success).toBe(true);
    expect(result.data[0].code).toBe("AC");
    expect(result.data[0]).not.toHaveProperty("score");
    expect(result.attribution.license).toBe("ODbL-1.0");

    await krl.getStations();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

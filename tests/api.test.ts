import { describe, it, expect, vi, afterEach } from "vitest";
import { app } from "../src/api/app.js";
import { bmkg, transjakarta, krl } from "../src/index.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("REST API", () => {
  it("returns project information", async () => {
    const res = await app.request("/");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      success: true,
      name: "+62Public"
    });
  });

  it("returns healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("returns BMKG data", async () => {
    const spy = vi.spyOn(bmkg, "getLatestEarthquake");
    spy.mockRejectedValueOnce(new Error("Provider unavailable"));

    const res = await app.request(
      "/api/v1/bmkg/earthquakes/latest"
    );

    expect(spy).toHaveBeenCalledOnce();
    expect(res.status).toBe(500);
  });

  it("connects TransJakarta routes", async () => {
    const spy = vi.spyOn(transjakarta, "getRoutes");
    spy.mockRejectedValueOnce(new Error("Provider unavailable"));

    const res = await app.request(
      "/api/v1/transjakarta/routes"
    );

    expect(spy).toHaveBeenCalledOnce();
    expect(res.status).toBe(500);
  });

  it("connects KRL stations", async () => {
    const spy = vi.spyOn(krl, "getStations");
    spy.mockRejectedValueOnce(new Error("Provider unavailable"));

    const res = await app.request("/api/v1/krl/stations");

    expect(spy).toHaveBeenCalledOnce();
    expect(res.status).toBe(500);
  });

  it("rejects invalid KRL station codes", async () => {
    const res = await app.request(
      "/api/v1/krl/schedules/INVALID-CODE"
    );

    expect(res.status).toBe(400);
  });

  it("rejects unsupported KRL day parameters", async () => {
    const res = await app.request(
      "/api/v1/krl/schedules/SUD?day=INVALID"
    );

    expect(res.status).toBe(400);
  });

  it("returns 404 for unknown endpoints", async () => {
    const res = await app.request("/unknown");
    expect(res.status).toBe(404);
  });
});

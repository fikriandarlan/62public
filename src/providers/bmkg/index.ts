import { fetchJson } from "../../core/http.js";
import { MemoryCache } from "../../core/cache.js";
import { validateData } from "../../core/validation.js";
import { createResponse } from "../../core/response.js";
import { latestSchema, listSchema } from "./schema.js";
import { normalizeEarthquake } from "./normalizer.js";

const BASE_URL = "https://data.bmkg.go.id/DataMKG/TEWS";
const CACHE_TTL = 60000;

const cache = new MemoryCache<unknown>();
const pending = new Map<string, Promise<unknown>>();

async function request<T>(
  file: string,
  transform: (raw: unknown) => T
): Promise<T> {
  const cached = cache.get(file);
  if (cached !== undefined) return cached as T;

  const existing = pending.get(file);
  if (existing) return existing as Promise<T>;

  const task = (async () => {
    const raw = await fetchJson(`${BASE_URL}/${file}`);
    const result = transform(raw);
    cache.set(file, result, CACHE_TTL);
    return result;
  })();

  pending.set(file, task);

  try {
    return await task;
  } finally {
    pending.delete(file);
  }
}

export const bmkg = {
  getLatestEarthquake() {
    return request("autogempa.json", raw => {
      const result = validateData(latestSchema, raw);
      return createResponse(
        "BMKG",
        normalizeEarthquake(result.Infogempa.gempa)
      );
    });
  },

  getRecentEarthquakes() {
    return request("gempaterkini.json", raw => {
      const result = validateData(listSchema, raw);
      return createResponse(
        "BMKG",
        result.Infogempa.gempa.map(normalizeEarthquake)
      );
    });
  },

  getFeltEarthquakes() {
    return request("gempadirasakan.json", raw => {
      const result = validateData(listSchema, raw);
      return createResponse(
        "BMKG",
        result.Infogempa.gempa.map(normalizeEarthquake)
      );
    });
  }
};

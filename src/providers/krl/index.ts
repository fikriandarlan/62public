import { z } from "zod";
import { fetchJson } from "../../core/http.js";
import { MemoryCache } from "../../core/cache.js";
import { validateData } from "../../core/validation.js";
import { createResponse } from "../../core/response.js";
import { PublicDataError } from "../../core/errors.js";

const BASE_URL = "https://api.commute.shiorilabs.id";
const cache = new MemoryCache<unknown>();
const pending = new Map<string, Promise<unknown>>();

const attribution = {
  publisher: "Commute Data API",
  sourceUrl: BASE_URL,
  license: "ODbL-1.0",
  licenseUrl: "https://opendatacommons.org/licenses/odbl/1-0/",
  documentationUrl: "https://data.commute.shiorilabs.id/docs",
  changes: "Selected fields and standardized JSON response",
  official: false
};

const stationSchema = z.object({
  id: z.string(),
  name: z.string(),
  officialName: z.string().nullish(),
  code: z.string(),
  regionCode: z.string().nullish(),
  operator: z.string(),
  lines: z.array(z.string()),
  latitude: z.number().min(-90).max(90).nullish(),
  longitude: z.number().min(-180).max(180).nullish()
});

const timeSchema = z.string()
  .regex(/^\d{2,}:[0-5]\d:[0-5]\d$/);

const scheduleSchema = z.object({
  id: z.string(),
  stationId: z.string(),
  tripNumber: z.string(),
  estimatedDeparture: timeSchema.nullish(),
  estimatedArrival: timeSchema.nullish(),
  boundFor: z.string(),
  lineCode: z.string(),
  dayMask: z.number().int(),
  updatedAt: z.string().optional()
});

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  ttl: number
): Promise<T> {
  const cached = cache.get(path);
  if (cached !== undefined) return cached as T;

  const existing = pending.get(path);
  if (existing) return existing as Promise<T>;

  const task = (async () => {
    const raw = await fetchJson(`${BASE_URL}${path}`);
    const result = validateData(
      z.object({ data: schema }),
      raw
    );

    cache.set(path, result.data, ttl);
    return result.data;
  })();

  pending.set(path, task);

  try {
    return await task;
  } finally {
    pending.delete(path);
  }
}

export const krl = {
  async getStations() {
    const stations = await request(
      "/stations/KCI",
      z.array(stationSchema),
      3600000
    );

    return {
      ...createResponse("KRL", stations),
      attribution
    };
  },

  async getSchedules(stationCode: string, day = "WD") {
    const code = stationCode.trim().toUpperCase();

    if (!/^[A-Z0-9]{1,10}$/.test(code) || day !== "WD") {
      throw new PublicDataError(
        "Invalid station code or unsupported day",
        "INVALID_OPTIONS"
      );
    }

    const schedules = await request(
      `/stations/KCI/${code}/timetable?day=${day}`,
      z.array(scheduleSchema),
      300000
    );

    return {
      ...createResponse("KRL", schedules),
      stationCode: code,
      day,
      timezone: "Asia/Jakarta",
      attribution
    };
  }
};


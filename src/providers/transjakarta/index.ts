import { guardUpstream } from "../../core/upstream-limit.js";
import JSZip from "jszip";
import { parse } from "csv-parse/sync";
import { MemoryCache } from "../../core/cache.js";
import { PublicDataError } from "../../core/errors.js";
import { createResponse } from "../../core/response.js";
import { validateData } from "../../core/validation.js";
import { z } from "zod";

const URL = "https://gtfs.transjakarta.co.id/files/file_gtfs.zip";
const cache = new MemoryCache<JSZip>();
let pending: Promise<JSZip> | undefined;

const attribution = {
  publisher: "PT Transportasi Jakarta",
  sourceUrl: URL,
  format: "GTFS Static",
  copyright: "GTFS Static Transjakarta (c) 2026 PT Transportasi Jakarta",
  license: "CC-BY-4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  licenseSource: "https://ppid.transjakarta.co.id/informasi/berkala",
  changes: "Normalized to JSON"
};

async function loadFeed(): Promise<JSZip> {
  const cached = cache.get("gtfs");
  if (cached) return cached;
  if (pending) return pending;

  pending = (async () => {
    guardUpstream(URL);
    const response = await fetch(URL, {
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      throw new PublicDataError(
        "GTFS download failed",
        "HTTP_ERROR",
        response.status
      );
    }

    const zip = await JSZip.loadAsync(
      await response.arrayBuffer()
    );

    cache.set("gtfs", zip, 3600000);
    return zip;
  })();

  try {
    return await pending;
  } finally {
    pending = undefined;
  }
}

async function readTable<T>(
  filename: string,
  schema: z.ZodType<T>
): Promise<T[]> {
  const zip = await loadFeed();
  const file = zip.file(filename);

  if (!file) {
    throw new PublicDataError(
      `Missing GTFS file: ${filename}`,
      "INVALID_FEED"
    );
  }

  const rows: unknown = parse(await file.async("string"), {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true
  });

  return validateData(z.array(schema), rows);
}

const routeSchema = z.object({
  route_id: z.string().min(1),
  route_short_name: z.string().optional(),
  route_long_name: z.string().optional(),
  route_type: z.string().regex(/^\d+$/).transform(Number)
});

const coordinate = z.string().min(1).pipe(
  z.coerce.number()
);

const stopSchema = z.object({
  stop_id: z.string().min(1),
  stop_name: z.string().min(1),
  stop_lat: coordinate.pipe(z.number().min(-90).max(90)),
  stop_lon: coordinate.pipe(z.number().min(-180).max(180))
});

const tripSchema = z.object({
  trip_id: z.string().min(1),
  route_id: z.string().min(1),
  service_id: z.string().min(1)
});

const frequencySchema = z.object({
  trip_id: z.string().min(1),
  start_time: z.string().regex(/^\d{2,}:[0-5]\d:[0-5]\d$/),
  end_time: z.string().regex(/^\d{2,}:[0-5]\d:[0-5]\d$/),
  headway_secs: z.coerce.number().int().positive()
});

export const transjakarta = {
  async getRoutes() {
    const rows = await readTable("routes.txt", routeSchema);

    return {
      ...createResponse("TransJakarta", rows.map(row => ({
        id: row.route_id,
        shortName: row.route_short_name || null,
        longName: row.route_long_name || null,
        type: row.route_type
      }))),
      attribution
    };
  },

  async getStops() {
    const rows = await readTable("stops.txt", stopSchema);

    return {
      ...createResponse("TransJakarta", rows.map(row => ({
        id: row.stop_id,
        name: row.stop_name,
        latitude: row.stop_lat,
        longitude: row.stop_lon
      }))),
      attribution
    };
  },

  async getSchedules(routeId?: string) {
    const [trips, frequencies] = await Promise.all([
      readTable("trips.txt", tripSchema),
      readTable("frequencies.txt", frequencySchema)
    ]);

    const tripMap = new Map(
      trips.map(trip => [trip.trip_id, trip])
    );

    const schedules = frequencies.map(row => {
      const trip = tripMap.get(row.trip_id);

      if (!trip) {
        throw new PublicDataError(
          "Unknown trip reference",
          "INVALID_FEED"
        );
      }

      return {
        tripId: row.trip_id,
        routeId: trip.route_id,
        serviceId: trip.service_id,
        startTime: row.start_time,
        endTime: row.end_time,
        intervalSeconds: row.headway_secs
      };
    });

    return {
      ...createResponse(
        "TransJakarta",
        schedules.filter(row =>
          !routeId || row.routeId === routeId
        )
      ),
      scheduleType: "frequency" as const,
      timezone: "Asia/Jakarta",
      attribution
    };
  }
};

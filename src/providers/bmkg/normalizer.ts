import type { RawEarthquake } from "./schema.js";
import { PublicDataError } from "../../core/errors.js";

export function normalizeEarthquake(raw: RawEarthquake) {
  const parts = raw.Coordinates.split(",");
  const [latitude, longitude] = parts.map(Number);

  if (
    parts.length !== 2 ||
    parts.some(part => !part.trim()) ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    Math.abs(latitude) > 90 ||
    Math.abs(longitude) > 180
  ) {
    throw new PublicDataError(
      "Invalid earthquake coordinates",
      "VALIDATION_ERROR"
    );
  }

  return {
    datetime: new Date(raw.DateTime).toISOString(),
    magnitude: raw.Magnitude,
    depthKm: raw.Kedalaman,
    latitude,
    longitude,
    region: raw.Wilayah,
    potential: raw.Potensi ?? null,
    felt: raw.Dirasakan ?? null,
    shakemapUrl: raw.Shakemap
      ? `https://static.bmkg.go.id/${encodeURIComponent(raw.Shakemap)}`
      : null
  };
}

export type Earthquake = ReturnType<typeof normalizeEarthquake>;

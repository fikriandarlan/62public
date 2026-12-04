import { z } from "zod";

const numericText = z.string()
  .trim()
  .regex(/^-?\d+(\.\d+)?$/)
  .transform(Number);

export const earthquakeSchema = z.object({
  DateTime: z.string().refine(
    value => Number.isFinite(Date.parse(value))
  ),
  Magnitude: numericText.pipe(z.number().nonnegative()),
  Kedalaman: z.string()
    .regex(/^\d+(\.\d+)?\s*km$/i)
    .transform(value => parseFloat(value)),
  Coordinates: z.string(),
  Wilayah: z.string(),
  Potensi: z.string().optional(),
  Dirasakan: z.string().optional(),
  Shakemap: z.string().optional()
});

export const latestSchema = z.object({
  Infogempa: z.object({
    gempa: earthquakeSchema
  })
});

export const listSchema = z.object({
  Infogempa: z.object({
    gempa: z.array(earthquakeSchema)
  })
});

export type RawEarthquake = z.infer<typeof earthquakeSchema>;

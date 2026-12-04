import { z } from "zod";
import { PublicDataError } from "./errors.js";

export function validateData<T>(
  schema: z.ZodType<T>,
  data: unknown
): T {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new PublicDataError(
      result.error.message,
      "VALIDATION_ERROR"
    );
  }

  return result.data;
}

import type {
  DataSource,
  PublicDataResponse
} from "../types/response.js";

export function createResponse<T>(
  source: DataSource,
  data: T
): PublicDataResponse<T> {
  return {
    success: true,
    source,
    fetchedAt: new Date().toISOString(),
    data
  };
}

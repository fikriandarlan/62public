import { guardUpstream } from "./upstream-limit.js";
import { PublicDataError } from "./errors.js";

export interface HttpOptions {
  timeout?: number;
  retries?: number;
  headers?: Record<string, string>;
}

export async function fetchJson(
  url: string,
  options: HttpOptions = {}
): Promise<unknown> {
  const {
    timeout = 10000,
    retries = 2,
    headers = {}
  } = options;

  if (!Number.isInteger(retries) || retries < 0 || retries > 5) {
    throw new PublicDataError("Invalid retry configuration", "INVALID_OPTIONS");
  }

  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new PublicDataError("Invalid timeout", "INVALID_OPTIONS");
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      guardUpstream(url);
      const response = await fetch(url, {
        signal: AbortSignal.timeout(timeout),
        headers: {
          Accept: "application/json",
          ...headers
        }
      });

      if (!response.ok) {
        throw new PublicDataError(
          `HTTP ${response.status}`,
          "HTTP_ERROR",
          response.status
        );
      }

      return await response.json();
    } catch (error) {
      const retryable = error instanceof PublicDataError
        ? [408, 500, 502, 503, 504].includes(error.status ?? 0)
        : error instanceof TypeError ||
          (error instanceof Error && error.name === "TimeoutError");

      if (!retryable || attempt === retries) {
        if (error instanceof PublicDataError) throw error;

        throw new PublicDataError(
          error instanceof Error ? error.message : "Request failed",
          "REQUEST_FAILED"
        );
      }

      await new Promise(resolve =>
        setTimeout(resolve, 500 * 2 ** attempt)
      );
    }
  }

  throw new PublicDataError("Request failed", "REQUEST_FAILED");
}

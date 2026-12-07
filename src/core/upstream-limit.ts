import { PublicDataError } from "./errors.js";

const requests = new Map<string, number[]>();

export function guardUpstream(url: string): void {
  const host = new URL(url).hostname;
  const now = Date.now();

  const limit = host === "data.bmkg.go.id" ? 30 : 20;

  const recent = (requests.get(host) ?? [])
    .filter(time => now - time < 60000);

  if (recent.length >= limit) {
    throw new PublicDataError(
      "Upstream request limit exceeded",
      "UPSTREAM_RATE_LIMIT",
      429
    );
  }

  recent.push(now);
  requests.set(host, recent);
}

import { rateLimit } from "./middleware/rate-limit.js";
import { Hono } from "hono";
import { cors } from "hono/cors";

import {
  VERSION,
  PROJECT_NAME,
  bmkg,
  transjakarta,
  krl,
  PublicDataError
} from "../index.js";

export const app = new Hono();

app.use("/api/*", cors());
app.use("/api/*", rateLimit());

app.get("/", c => c.json({
  success: true,
  name: PROJECT_NAME,
  version: VERSION,
  message: "Indonesian Public Data Toolkit",
  providers: ["BMKG", "TransJakarta", "KRL"]
}));

app.get("/health", c => c.json({
  status: "ok"
}));

// BMKG
app.get("/api/v1/bmkg/earthquakes/latest", async c =>
  c.json(await bmkg.getLatestEarthquake())
);

app.get("/api/v1/bmkg/earthquakes/recent", async c =>
  c.json(await bmkg.getRecentEarthquakes())
);

app.get("/api/v1/bmkg/earthquakes/felt", async c =>
  c.json(await bmkg.getFeltEarthquakes())
);

// TransJakarta
app.get("/api/v1/transjakarta/routes", async c =>
  c.json(await transjakarta.getRoutes())
);

app.get("/api/v1/transjakarta/stops", async c =>
  c.json(await transjakarta.getStops())
);

app.get("/api/v1/transjakarta/schedules", async c =>
  c.json(await transjakarta.getSchedules(
    c.req.query("routeId")
  ))
);

// KRL
app.get("/api/v1/krl/stations", async c =>
  c.json(await krl.getStations())
);

app.get("/api/v1/krl/schedules/:stationCode", async c =>
  c.json(await krl.getSchedules(
    c.req.param("stationCode"),
    c.req.query("day") ?? "WD"
  ))
);

// Error handling
app.onError((error, c) => {
  if (error instanceof PublicDataError) {
    const invalid = error.code === "INVALID_OPTIONS";

    return c.json({
      success: false,
      error: {
        code: error.code,
        message: invalid
          ? error.message
          : "Public data provider request failed"
      }
    }, invalid ? 400 : 502);
  }

  console.error(error);

  return c.json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Internal server error"
    }
  }, 500);
});

app.notFound(c => c.json({
  success: false,
  error: {
    code: "NOT_FOUND",
    message: "Endpoint not found"
  }
}, 404));


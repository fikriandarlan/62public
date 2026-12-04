import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { VERSION, PROJECT_NAME } from "../index.js";

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    success: true,
    name: PROJECT_NAME,
    version: VERSION,
    message: "Indonesian Public Data Toolkit"
  });
});

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

serve({
  fetch: app.fetch,
  port: 3000,
  hostname: "127.0.0.1"
});

console.log("+62Public API: http://localhost:3000");

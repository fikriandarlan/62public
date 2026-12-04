import { serve } from "@hono/node-server";
import { app } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

serve({
  fetch: app.fetch,
  port,
  hostname: "127.0.0.1"
});

console.log(`+62Public API: http://localhost:${port}`);

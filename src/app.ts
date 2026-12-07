import type { Hono } from "hono";
import { app } from "./api/app.js";

const handler: Hono = app;

export default handler;

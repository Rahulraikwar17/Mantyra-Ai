import { env } from "../config/env.js";

export function corsMiddleware(req, res, next) {
  const origin = req.get("Origin");
  if (origin && !env.frontendOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: "Origin not allowed" });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
    res.setHeader("Vary", "Origin");
  }

  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
}

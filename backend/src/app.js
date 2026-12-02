import cookieParser from "cookie-parser";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import { corsMiddleware } from "./middleware/cors.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import routes from "./routes/index.routes.js";

const app = express();

app.set("trust proxy", 1); 
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/", (req, res) => res.send("Mantyra API is running"));
app.get("/api/v1/health", (req, res) => res.json({ ok: true }));

app.use("/api/v1", routes);
app.use(notFound);
app.use(errorMiddleware);

export default app;
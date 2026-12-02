import "dotenv/config";

const required = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "GROQ_API_KEY",
  "TAVILY_URL",
  "COHERE_API_KEY",
];

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

for (const name of ["ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"]) {
  if (process.env[name].length < 32) {
    throw new Error(`${name} must be at least 32 characters long`);
  }
}

if (process.env.ACCESS_TOKEN_SECRET === process.env.REFRESH_TOKEN_SECRET) {
  throw new Error("Access and refresh token secrets must be different");
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const nodeEnv = process.env.NODE_ENV ?? "development";
if (!["development", "test", "production"].includes(nodeEnv)) {
  throw new Error("NODE_ENV must be development, test, or production");
}

const defaultFrontendUrl = nodeEnv === "production"
  ? "https://mantyra-ai.vercel.app"
  : "http://localhost:5173";
const frontendOrigins = [
  ...new Set([defaultFrontendUrl, process.env.FRONTEND_URL].filter(Boolean).map((value) => {
    try {
      const parsedUrl = new URL(value);
      if (!["http:", "https:"].includes(parsedUrl.protocol) || parsedUrl.pathname !== "/" || parsedUrl.search || parsedUrl.hash) {
        throw new Error();
      }
      return parsedUrl.origin;
    } catch {
      throw new Error("FRONTEND_URL must be an absolute URL origin");
    }
  })),
];
if (frontendOrigins.length === 0) {
  throw new Error("At least one frontend origin must be configured");
}

export const env = Object.freeze({
  port,
  nodeEnv,
  frontendOrigins: Object.freeze(frontendOrigins),
  mongoUri: process.env.MONGODB_URI,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  groqApiKey: process.env.GROQ_API_KEY,
  tavilyApiKey: process.env.TAVILY_URL,
  cohereApiKey: process.env.COHERE_API_KEY,
});

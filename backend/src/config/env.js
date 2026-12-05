import "dotenv/config";

const tavilyApiKey = process.env.TAVILY_API_KEY || process.env.TAVILY_URL;

const required = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "GROQ_API_KEY",
  "COHERE_API_KEY",
];

const missing = required.filter((name) => !process.env[name]);
if (!tavilyApiKey) missing.push("TAVILY_API_KEY");
if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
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

const parseOrigin = (value) => {
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    return url.origin;
  } catch {
    throw new Error(`Invalid frontend origin: "${value}"`);
  }
};

const frontendOrigins = [
  ...new Set(
    [
      "https://mantyra-e11mavj30-rahul-raikwars-projects.vercel.app",
      ...(nodeEnv === "production" ? [] : ["http://localhost:5173"]),
      ...(process.env.FRONTEND_URL ?? "").split(",").filter((v) => v.trim()),
    ].map(parseOrigin)
  ),
];

export const env = Object.freeze({
  port,
  nodeEnv,
  frontendOrigins: Object.freeze(frontendOrigins),
  mongoUri: process.env.MONGODB_URI,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  groqApiKey: process.env.GROQ_API_KEY,
  tavilyApiKey,
  cohereApiKey: process.env.COHERE_API_KEY,
});
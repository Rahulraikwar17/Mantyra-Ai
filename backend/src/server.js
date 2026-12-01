import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

await connectDatabase();

app.listen(env.port, () => {
  console.log(`Mantyra AI API listening on port ${env.port}`);
});

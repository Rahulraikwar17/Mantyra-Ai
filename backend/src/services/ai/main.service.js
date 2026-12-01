import { ChatGroq } from "@langchain/groq";
import { env } from "../../config/env.js";
import { ChatCohere } from "@langchain/cohere";
import { ChatOpenAI } from "@langchain/openai";
import e from "express";
// const model = new ChatGroq({
//   model: "openai/gpt-oss-120b",
//   apiKey: env.groqApiKey,
// });

// const model = new ChatCohere({
//   model: "command-a-03-2025",
//   apiKey: env.cohereApiKey,
// });

const model = new ChatOpenAI({
  model: "command-a-plus-05-2026",
  apiKey: env.cohereApiKey,
  configuration: {
    baseURL: "https://api.cohere.ai/compatibility/v1",
  },
});

export default model;

import { ChatGroq } from "@langchain/groq";
import { env } from "../../config/env.js";
import * as z from "zod";
import { HumanMessage, SystemMessage } from "langchain";

const model = new ChatGroq({
  model: "qwen/qwen3.8-27b",
  apiKey: env.groqApiKey,
});

const structureModel = model.withStructuredOutput(
  z.object({
    title: z
      .string()
      .min(1)
      .max(60)
      .describe(
        "Teh title of the conversation of the basis of the user's message",
      ),
  }),
);

export async function generateTitle(message) {
  const systemMessage = new SystemMessage(`
        You are an ai assistant that generates the concise and relevant title for a conversation based on the user's message.

        ## Follow  these guidelines :
        -The title should be concise and relevant to the user's message.
        - The title should be no longer than 60 characters.
        -Avoid using generic titles like "Chat" or "Conversation".
        -Focus on the main topic or the user's message .
        `);

  const humanMessage = new HumanMessage(message);

  const response = await structureModel.invoke([systemMessage, humanMessage]);

  return response;
}

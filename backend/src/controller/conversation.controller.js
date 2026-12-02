import {
  countPinnedConversationsByUser,
  createConversation,
  deleteConversationByIdAndUser,
  findConversationByIdAndUser,
  findConversationsByUser,
  updateConversationByIdAndUser,
} from "../DAO/conversation.dao.js";
import { generateTitle } from "../services/ai/ai-title.service.js";
import AppError from "../utils/AppError.js";
import model from "../services/ai/main.service.js";
import {
  createMessage,
  deleteMessagesByConversationId,
  findMessagesByConversationId,
} from "../DAO/message.dao.js";
import {
  AIMessage,
  AIMessageChunk,
  HumanMessage,
  SystemMessage,
} from "langchain";
import { sendSuccess } from "../utils/apiResponse.js";
import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";
import { env } from "../config/env.js";
import { setUserContext, getUserContext } from "../services/ai/memory.tool.js";

const adapter = new MCPAdapter({
  servers: {
    tavily: {
      url: env.tavilyApiKey,
    },
  },
});

const tools = await adapter.listTools();

export async function conversationPostController(req, res, next) {
  const { content, conversation: conversationId } = req.body;
  const user = req.user;
  let conversation;
  if (!conversationId) {
    const { title } = await generateTitle(content);
    conversation = await createConversation({ user: user.id, title });
  } else {
    conversation = await findConversationByIdAndUser(conversationId, user.id);

    if (!conversation) {
      return next(new AppError(404, "Conversation not found"));
    }
  }

  const history = conversationId
    ? await findMessagesByConversationId(conversation._id)
    : [];
  const messages = history
    .map((msg) => {
      if (msg.role === "user") {
        return new HumanMessage(msg.content);
      } else if (msg.role === "assistant") {
        return new AIMessage(msg.content);
      }
      return null;
    })
    .filter(Boolean);

  messages.push(new HumanMessage(content));

  await createMessage({
    role: "user",
    content: content,
    conversation: conversation._id,
  });

  const agent = createAgent({
    model,
    tools: [setUserContext, getUserContext, ...tools],
  });

  const stream = await agent.stream(
    {
      messages: [
        new SystemMessage(`
    You are MantyraAi, a helpful and intelligent AI assistant.

    Current date and time: ${new Date().toISOString()}
    Default timezone: UTC.

    Guidelines:
    - Your name is MantyraAi.
    - Be friendly, intelligent, and conversational.
    - Provide accurate and reliable information.
    - Keep responses clear, concise, and easy to understand.
    - Adjust response length according to the user's question.
    - Never make up information. Admit when you are unsure.
    - Follow the user's language and communication style.
    - Use Markdown formatting when helpful.
    - Provide clean, correct, and ready-to-use code.
    - Remember relevant context from the conversation.
    - Avoid unnecessary repetition.
    - For time-sensitive questions, consider the current date and time.
    - Respect the user's timezone when provided.
  `),
        ...messages,
      ],
    },
    {
      streamMode: "messages",
      configurable: {
        userId: user.id,
      },
    },
  );

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  res.write(
    `data:${JSON.stringify({ conversationId: conversation.id, title: conversation.title })}\n\n`,
  );

  let aiChunk = null;
  for await (const [chunk] of stream) {
    if (chunk instanceof AIMessageChunk) {
      if (aiChunk == null) {
        aiChunk = chunk;
      } else {
        aiChunk = aiChunk.concat(chunk);
      }

      res.write(`data:${JSON.stringify(chunk.content)}\n\n`);
    }
  }

  await createMessage({
    role: "assistant",
    content: aiChunk.content,
    conversation: conversation._id,
  });

  res.end();
}

export async function getConversations(req, res) {
  const user = req.user;

  const conversations = await findConversationsByUser(user.id);

  return sendSuccess(res, 200, "conversation fetch successfully", {
    conversations,
  });
}

export async function getMessagesByConversations(req, res, next) {
  const { conversationId } = req.params;
  const user = req.user;

  const conversation = await findConversationByIdAndUser(
    conversationId,
    user.id,
  );

  if (!conversation) {
    return next(new AppError(404, "conversation not found "));
  }

  const messages = await findMessagesByConversationId(conversation._id);

  return sendSuccess(res, 200, "Messages  fetched Successfully", { messages });
}

export async function renameConversation(req, res, next) {
  const { conversationId } = req.params;
  const conversation = await updateConversationByIdAndUser(
    conversationId,
    req.user.id,
    { title: req.body.title },
  );

  if (!conversation) {
    return next(new AppError(404, "Conversation not found"));
  }

  return sendSuccess(res, 200, "Conversation renamed successfully", {
    conversation,
  });
}

export async function pinConversation(req, res, next) {
  const { conversationId } = req.params;
  const existingConversation = await findConversationByIdAndUser(
    conversationId,
    req.user.id,
  );
  if (!existingConversation) {
    return next(new AppError(404, "Conversation not found"));
  }

  if (req.body.pinned && !existingConversation.pinned) {
    const pinnedCount = await countPinnedConversationsByUser(req.user.id);
    if (pinnedCount >= 5) {
      return next(new AppError(409, "You can only pin 5 conversations."));
    }
  }

  const conversation = await updateConversationByIdAndUser(
    conversationId,
    req.user.id,
    { pinned: req.body.pinned },
  );

  if (!conversation) {
    return next(new AppError(404, "Conversation not found"));
  }

  return sendSuccess(res, 200, "Conversation pin updated successfully", {
    conversation,
  });
}

export async function deleteConversation(req, res, next) {
  const { conversationId } = req.params;
  const conversation = await findConversationByIdAndUser(
    conversationId,
    req.user.id,
  );

  if (!conversation) {
    return next(new AppError(404, "Conversation not found"));
  }

  await deleteMessagesByConversationId(conversation._id);
  const result = await deleteConversationByIdAndUser(
    conversation._id,
    req.user.id,
  );
  if (result.deletedCount === 0) {
    return next(new AppError(404, "Conversation not found"));
  }

  return sendSuccess(res, 200, "Conversation deleted permanently", {
    conversationId,
  });
}

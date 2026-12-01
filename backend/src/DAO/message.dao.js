import MessageModel from "../models/message.model.js";

/**
 * Creates and persists a message.
 * @param {{ role: "user" | "assistant" | "tool", content: string, conversation: string | import("mongoose").Types.ObjectId }} input Message data.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown>>}
 * @throws {Error} When persistence fails.
 */
export async function createMessage(input) {
  const message = new MessageModel(input);
  return message.save();
}

/**
 * Finds the messages in a conversation in chronological order.
 * @param {string | import("mongoose").Types.ObjectId} conversationId Conversation identifier.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown>[]>}
 * @throws {Error} When the database query fails.
 */
export async function findMessagesByConversationId(conversationId) {
  return MessageModel.find({ conversation: conversationId }).sort({ createdAt: 1 });
}

export async function deleteMessagesByConversationId(conversationId) {
  return MessageModel.deleteMany({ conversation: conversationId });
}


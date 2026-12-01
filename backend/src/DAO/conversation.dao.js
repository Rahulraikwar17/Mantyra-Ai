import ConversationModel from "../models/conversation.model.js";

/**
 * Creates and persists a conversation.
 * @param {{ user: string | import("mongoose").Types.ObjectId, lastMessage?: Date | null }} input Conversation data.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown>>}
 * @throws {Error} When persistence fails.
 */
export async function createConversation(input) {
  const conversation = new ConversationModel(input);
  return conversation.save();
}

/**
 * Finds a conversation owned by a user.
 * @param {string | import("mongoose").Types.ObjectId} conversationId Conversation identifier.
 * @param {string | import("mongoose").Types.ObjectId} userId Owner identifier.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database query fails.
 */
export async function findConversationByIdAndUser(conversationId, userId) {
  return ConversationModel.findOne({ _id: conversationId, user: userId });
}

export async function findConversationsByUser(userId) {
  return ConversationModel.find({ user: userId }).sort({ pinned: -1, lastUpdate: -1 });
}

export async function countPinnedConversationsByUser(userId) {
  return ConversationModel.countDocuments({ user: userId, pinned: true });
}

export async function updateConversationByIdAndUser(conversationId, userId, updates) {
  return ConversationModel.findOneAndUpdate(
    { _id: conversationId, user: userId },
    updates,
    { new: true, runValidators: true },
  );
}

export async function deleteConversationByIdAndUser(conversationId, userId) {
  return ConversationModel.deleteOne({ _id: conversationId, user: userId });
}

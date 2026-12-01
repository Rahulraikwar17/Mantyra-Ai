import { body, param } from "express-validator";

export const createConversationMessageValidator = [
  body("content")
    .isString()
    .withMessage("Content must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Content is required"),
  body("conversation")
    .optional()
    .isMongoId()
    .withMessage("Conversation must be a valid MongoDB ObjectId"),
];

export const conversationIdValidator = [
  param("conversationId")
    .isMongoId()
    .withMessage("Conversation ID must be valid"),
];

export const renameConversationValidator = [
  ...conversationIdValidator,
  body("title")
    .isString()
    .withMessage("Title must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Title must be 100 characters or fewer"),
];

export const pinConversationValidator = [
  ...conversationIdValidator,
  body("pinned")
    .isBoolean()
    .withMessage("Pinned must be a boolean")
    .toBoolean(),
];

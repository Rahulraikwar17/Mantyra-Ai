import { Router } from "express";
import {
  conversationIdValidator,
  createConversationMessageValidator,
  pinConversationValidator,
  renameConversationValidator,
} from "../validators/conversations.validator.js";
import {
  conversationPostController,
  deleteConversation,
  getConversations,
  getMessagesByConversations,
  pinConversation,
  renameConversation,
} from "../controller/conversation.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  createConversationMessageValidator,
  validate,
  asyncHandler(conversationPostController),
);
router.get("/", requireAuth, asyncHandler(getConversations));

router.get(
  "/messages/:conversationId",
  requireAuth,
  asyncHandler(getMessagesByConversations),
);
router.patch(
  "/:conversationId/title",
  requireAuth,
  renameConversationValidator,
  validate,
  asyncHandler(renameConversation),
);
router.patch(
  "/:conversationId/pin",
  requireAuth,
  pinConversationValidator,
  validate,
  asyncHandler(pinConversation),
);
router.delete(
  "/:conversationId",
  requireAuth,
  conversationIdValidator,
  validate,
  asyncHandler(deleteConversation),
);
export default router;

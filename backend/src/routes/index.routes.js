import { Router } from "express";
import authRoutes from "./auth.routes.js";
import conversationRoutes from "./conversations.route.js";
const router = Router();
router.use("/auth", authRoutes);
router.use("/conversation", conversationRoutes);

export default router;

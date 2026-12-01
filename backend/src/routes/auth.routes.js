import { Router } from "express";
import { login, logout, me, refresh, register } from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";

const router = Router();

/**
 * Authenticates a new account request and creates the account.
 * @type {import("express").RequestHandler[]}
 */
router.post("/register", registerValidator, validate, asyncHandler(register));

/**
 * Authenticates credentials and issues a token pair.
 * @type {import("express").RequestHandler[]}
 */
router.post("/login", loginValidator, validate, asyncHandler(login));

/**
 * Rotates a valid refresh token.
 * @type {import("express").RequestHandler[]}
 */
router.post("/refresh", asyncHandler(refresh));

/**
 * Clears the current refresh session.
 * @type {import("express").RequestHandler[]}
 */
router.post("/logout", asyncHandler(logout));

/**
 * Returns the authenticated user's profile.
 * @type {import("express").RequestHandler[]}
 */
router.get("/me", requireAuth, asyncHandler(me));

export default router;

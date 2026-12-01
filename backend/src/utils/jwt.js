import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Creates a short-lived access token.
 * @param {{ id: string, email: string }} payload Authenticated user claims.
 * @returns {string}
 */
export function createAccessToken(payload) {
  return jwt.sign(payload, env.accessTokenSecret, { expiresIn: "15m" });
}

/**
 * Creates a rotating refresh token.
 * @param {{ id: string, email: string }} payload Authenticated user claims.
 * @returns {string}
 */
export function createRefreshToken(payload) {
  return jwt.sign(payload, env.refreshTokenSecret, { expiresIn: "7d" });
}

/**
 * Verifies an access token.
 * @param {string} token Signed JWT.
 * @returns {{ id: string, email: string }}
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.accessTokenSecret);
}

/**
 * Verifies a refresh token.
 * @param {string} token Signed JWT.
 * @returns {{ id: string, email: string }}
 */
export function verifyRefreshToken(token, options = {}) {
  return jwt.verify(token, env.refreshTokenSecret, options);
}

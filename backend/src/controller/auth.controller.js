import {
  clearRefreshToken,
  createUser,
  findUserByEmail,
  findUserById,
  findUserByIdWithRefreshToken,
  updateRefreshToken,
} from "../DAO/user.dao.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { createAccessToken, createRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

const COOKIE_NAME = "downbot_refresh";
const COOKIE_PATH = "/api/v1/auth";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    maxAge: SEVEN_DAYS,
    path: COOKIE_PATH,
  };
}

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function issueTokenPair(user) {
  const claims = { id: user._id.toString(), email: user.email };
  return { accessToken: createAccessToken(claims), refreshToken: createRefreshToken(claims) };
}

function sendAuthenticated(res, status, message, user, tokens) {
  res.cookie(COOKIE_NAME, tokens.refreshToken, cookieOptions());
  return sendSuccess(res, status, message, {
    user: publicUser(user),
    accessToken: tokens.accessToken,
  });
}

/**
 * Registers a new user and issues an access token and refresh cookie.
 * @param {import("express").Request} req Registration body.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<import("express").Response>}
 */
export async function register(req, res) {
  const user = await createUser({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });
  const tokens = issueTokenPair(user);
  await updateRefreshToken(user._id.toString(), tokens.refreshToken);
  return sendAuthenticated(res, 201, "Account created successfully", user, tokens);
}

/**
 * Authenticates credentials and issues a new token pair.
 * @param {import("express").Request} req Login body.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<import("express").Response>}
 * @throws {AppError} When credentials are invalid.
 */
export async function login(req, res) {
  const user = await findUserByEmail(req.body.email);
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError(401, "Invalid credentials");
  }
  const tokens = issueTokenPair(user);
  await updateRefreshToken(user._id.toString(), tokens.refreshToken);
  return sendAuthenticated(res, 200, "Login successful", user, tokens);
}

/**
 * Validates and rotates the refresh cookie and persisted refresh token.
 * @param {import("express").Request} req Express request with refresh cookie.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<import("express").Response>}
 * @throws {AppError} When refresh authentication is missing or invalid.
 */
export async function refresh(req, res) {
  const token = req.cookies[COOKIE_NAME];
  if (!token) throw new AppError(401, "Invalid refresh token");

  const claims = verifyRefreshToken(token);
  const user = await findUserByIdWithRefreshToken(claims.id);
  if (!user || user.refreshToken !== token || user.email !== claims.email) {
    throw new AppError(401, "Invalid refresh token");
  }

  const tokens = issueTokenPair(user);
  await updateRefreshToken(user._id.toString(), tokens.refreshToken);
  return sendAuthenticated(res, 200, "Session refreshed", user, tokens);
}

/**
 * Invalidates the refresh token and clears the refresh cookie.
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<import("express").Response>}
 */
export async function logout(req, res) {
  const token = req.cookies[COOKIE_NAME];
  if (token) {
    let claims;
    try {
      claims = verifyRefreshToken(token, { ignoreExpiration: true });
    } catch (error) {
      if (error?.name !== "JsonWebTokenError") throw error;
    }
    if (claims?.id) await clearRefreshToken(claims.id);
  }
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    path: COOKIE_PATH,
  });
  return sendSuccess(res, 200, "Logged out successfully", {});
}

/**
 * Returns the currently authenticated user's public profile.
 * @param {import("express").Request} req Authenticated Express request.
 * @param {import("express").Response} res Express response.
 * @returns {Promise<import("express").Response>}
 * @throws {AppError} When the access-token user no longer exists.
 */
export async function me(req, res) {
  const user = await findUserById(req.auth.id);
  if (!user) throw new AppError(401, "Invalid credentials");
  return sendSuccess(res, 200, "Profile retrieved successfully", publicUser(user));
}

import mongoose from "mongoose";
import AppError from "../utils/AppError.js";
import { env } from "../config/env.js";

/**
 * Converts application, database, and JWT errors to the shared failure envelope.
 * @param {Error} error Error passed by Express.
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @returns {import("express").Response | void}
 */
export function errorMiddleware(error, req, res, next) {
  let statusCode = 500;
  let message = "Internal server error";
  let errors = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error?.code === 11000) {
    statusCode = 409;
    message = "A user with this email already exists";
    errors = [{ field: Object.keys(error.keyPattern ?? {})[0] ?? "email", message }];
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid request value";
    errors = [{ field: error.path, message }];
  } else if (error?.name === "JsonWebTokenError" || error?.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  } else {
    console.error("Unhandled request error:", error);
  }

  const body = { success: false, message, errors };
  if (env.nodeEnv !== "production") body.stack = error.stack;
  return res.status(statusCode).json(body);
}

import AppError from "../utils/AppError.js";

/**
 * Sends unmatched routes to the centralized error middleware.
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @throws {AppError} Always, with a 404 status.
 */
export function notFound(req, res, next) {
  next(new AppError(404, "Route not found"));
}

import { validationResult } from "express-validator";
import AppError from "../utils/AppError.js";

/**
 * Rejects requests containing express-validator errors.
 * @param {import("express").Request} req Express request.
 * @param {import("express").Response} res Express response.
 * @param {import("express").NextFunction} next Express next function.
 * @throws {AppError} With field-specific validation errors.
 */
export function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));
    return next(new AppError(422, "Validation failed", errors));
  }
  return next();
}

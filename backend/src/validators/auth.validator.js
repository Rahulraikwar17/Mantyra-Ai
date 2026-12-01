import { body } from "express-validator";

/**
 * Validates registration name, email, and password.
 * @throws {import("../utils/AppError.js").default} Through validate middleware on invalid input.
 */
export const registerValidator = [
  body("name").trim().notEmpty().withMessage("Name is required").bail()
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  body("email").trim().notEmpty().withMessage("Email is required").bail()
    .isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required").bail()
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
    .matches(/[A-Za-z]/).withMessage("Password must contain a letter")
    .matches(/\d/).withMessage("Password must contain a number"),
];

/**
 * Validates login credentials without revealing which credential is incorrect.
 * @throws {import("../utils/AppError.js").default} Through validate middleware on invalid input.
 */
export const loginValidator = [
  body("email").trim().isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  body("password").notEmpty().withMessage("Email and password are required"),
];

export default class AppError extends Error {
  /**
   * Creates an expected HTTP error.
   * @param {number} statusCode HTTP response status.
   * @param {string} message Safe message for the client.
   * @param {Array<{ field: string, message: string }>} [errors] Field errors.
   */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

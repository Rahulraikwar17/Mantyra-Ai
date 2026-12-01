/**
 * Sends the shared success response envelope.
 * @param {import("express").Response} res Express response.
 * @param {number} statusCode HTTP response status.
 * @param {string} message Success message.
 * @param {unknown} data Response data.
 * @returns {import("express").Response}
 */
export function sendSuccess(res, statusCode, message, data) {
  return res.status(statusCode).json({ success: true, message, data });
}

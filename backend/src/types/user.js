/**
 * @typedef {Object} User
 * @property {import("mongoose").Types.ObjectId} _id
 * @property {string} name
 * @property {string} email
 * @property {string} password Hashed password; never expose publicly.
 * @property {string | null} [refreshToken] Persisted refresh token; never expose publicly.
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} RegisterInput
 * @property {string} name
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} LoginInput
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} PublicUser
 * @property {string} id
 * @property {string} name
 * @property {string} email
 */

/**
 * @typedef {Object} TokenPair
 * @property {string} accessToken
 * @property {string} refreshToken
 */

export {};

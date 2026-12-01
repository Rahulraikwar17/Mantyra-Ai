import UserModel from "../models/user.model.js";

/**
 * Creates and persists a user.
 * @param {{ name: string, email: string, password: string }} input User credentials.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown>>}
 * @throws {Error} When persistence fails.
 */
export async function createUser(input) {
  const user = new UserModel(input);
  return user.save();
}

/**
 * Finds a user by normalized email and includes the password hash for login.
 * @param {string} email Normalized email address.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database query fails.
 */
export async function findUserByEmail(email) {
  return UserModel.findOne({ email }).select("+password");
}

/**
 * Finds a user by database identifier.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database query fails.
 */
export async function findUserById(id) {
  return UserModel.findById(id);
}

/**
 * Finds a user by identifier and includes its persisted refresh token.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database query fails.
 */
export async function findUserByIdWithRefreshToken(id) {
  return UserModel.findById(id).select("+refreshToken");
}

/**
 * Persists the active refresh token for a user.
 * @param {string} id User identifier.
 * @param {string} refreshToken New refresh token.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database update fails.
 */
export async function updateRefreshToken(id, refreshToken) {
  return UserModel.findByIdAndUpdate(id, { refreshToken }, { new: true }).select("+refreshToken");
}

/**
 * Invalidates a user's persisted refresh token.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").HydratedDocument<unknown> | null>}
 * @throws {Error} When the database update fails.
 */
export async function clearRefreshToken(id) {
  return UserModel.findByIdAndUpdate(id, { refreshToken: null }, { new: true });
}


import { findUserById } from "../DAO/user.dao.js";
import AppError from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

export async function requireAuth(req, res, next) {
  try {
    const authorization = req.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError(401, "Invalid credentials");
    }

    const claims = verifyAccessToken(authorization.slice(7));
    const user = await findUserById(claims.id);

    if (!user || user.email !== claims.email) {
      throw new AppError(401, "Invalid credentials");
    }

    req.user = {
      id: claims.id,
      email: claims.email
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

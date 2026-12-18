import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

// Requires a valid "Authorization: Bearer <token>" header and attaches the user to req.user.
export const protect = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Not authenticated. Please log in.");
  }

  const token = header.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws JsonWebTokenError / TokenExpiredError

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, "The account for this token no longer exists.");

  req.user = user;
  next();
};

// Role-based access control. Usage: authorize("admin")
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to perform this action.");
    }
    next();
  };

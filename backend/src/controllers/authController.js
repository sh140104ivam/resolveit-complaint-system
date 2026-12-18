import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

// POST /api/auth/signup  (public) - always creates a normal "user"; admins come from the seed script only
export const signup = async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(400, "Email is already registered");

  const user = await User.create({ name, email, password, role: "user" });

  res.status(201).json({ success: true, token: generateToken(user._id), user });
};

// POST /api/auth/login  (public)
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  // Same message for "no such user" and "wrong password" so attackers can't discover which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  res.json({ success: true, token: generateToken(user._id), user });
};

// GET /api/auth/me  (protected) - used by the frontend to restore the session on page refresh
export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

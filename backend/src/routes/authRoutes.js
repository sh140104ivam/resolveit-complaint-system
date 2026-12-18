import { Router } from "express";
import { signup, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { signupRules, loginRules, validate } from "../middleware/validators.js";

const router = Router();

router.post("/signup", signupRules, validate, signup);
router.post("/login", loginRules, validate, login);
router.get("/me", protect, getMe);

export default router;

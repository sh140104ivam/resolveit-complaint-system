import { body, param, validationResult } from "express-validator";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants.js";
import ApiError from "../utils/ApiError.js";

// Runs after the rule chains below: if any rule failed, respond with 400 and the list of problems.
export const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  throw new ApiError(400, "Validation failed", errors);
};

export const signupRules = [
  body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be 2-50 characters"),
  body("email").trim().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password").isLength({ min: 6, max: 64 }).withMessage("Password must be 6-64 characters"),
];

export const loginRules = [
  body("email").trim().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const complaintRules = [
  body("title").trim().isLength({ min: 5, max: 100 }).withMessage("Title must be 5-100 characters"),
  body("description")
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage("Description must be 20-1000 characters"),
  body("category").isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(", ")}`),
  body("priority").isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(", ")}`),
];

export const statusRules = [
  body("status").isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(", ")}`),
  body("resolutionNote")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Resolution note must be at most 1000 characters"),
];

export const idRule = [param("id").isMongoId().withMessage("Invalid complaint ID")];

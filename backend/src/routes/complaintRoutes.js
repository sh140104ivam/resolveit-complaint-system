import { Router } from "express";
import {
  getComplaints,
  getStats,
  getComplaint,
  createComplaint,
  updateComplaint,
  deleteComplaint,
  updateStatus,
} from "../controllers/complaintController.js";
import { protect, authorize } from "../middleware/auth.js";
import { complaintRules, statusRules, idRule, validate } from "../middleware/validators.js";

const router = Router();

// Every complaint route requires a logged-in user
router.use(protect);

router.get("/", getComplaints);
router.get("/stats", getStats); // must be declared before "/:id"
router.post("/", authorize("user"), complaintRules, validate, createComplaint);

router.get("/:id", idRule, validate, getComplaint);
router.put("/:id", authorize("user"), idRule, complaintRules, validate, updateComplaint);
router.delete("/:id", authorize("user"), idRule, validate, deleteComplaint);
router.patch("/:id/status", authorize("admin"), idRule, statusRules, validate, updateStatus);

export default router;

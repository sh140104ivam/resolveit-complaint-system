import Complaint from "../models/Complaint.js";
import ApiError from "../utils/ApiError.js";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Normal users only ever see their own complaints; admins see everything.
const scopeFor = (user) => (user.role === "admin" ? {} : { user: user._id });

// Loads a complaint and makes sure the current user is allowed to touch it.
const findAccessibleComplaint = async (id, user) => {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw new ApiError(404, "Complaint not found");
  if (user.role !== "admin" && !complaint.user.equals(user._id)) {
    throw new ApiError(403, "You do not have access to this complaint");
  }
  return complaint;
};

// Users may only edit/delete while the complaint is still "Open".
const assertOpen = (complaint, action) => {
  if (complaint.status !== "Open") {
    throw new ApiError(403, `Only complaints with status "Open" can be ${action}`);
  }
};

// GET /api/complaints?status=&category=&priority=&search=
export const getComplaints = async (req, res) => {
  const { status, category, priority, search } = req.query;
  const filter = scopeFor(req.user);

  if (status && STATUSES.includes(status)) filter.status = status;
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (priority && PRIORITIES.includes(priority)) filter.priority = priority;

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: regex }, { ticketId: regex }];
  }

  const complaints = await Complaint.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: complaints.length, complaints });
};

// GET /api/complaints/stats - KPI counts (global for admins, personal for users)
export const getStats = async (req, res) => {
  const rows = await Complaint.aggregate([
    { $match: scopeFor(req.user) },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const stats = {
    total: rows.reduce((sum, r) => sum + r.count, 0),
    open: byStatus["Open"] || 0,
    inProgress: byStatus["In Progress"] || 0,
    resolved: byStatus["Resolved"] || 0,
    closed: byStatus["Closed"] || 0,
  };

  res.json({ success: true, stats });
};

// GET /api/complaints/:id
export const getComplaint = async (req, res) => {
  const complaint = await findAccessibleComplaint(req.params.id, req.user);
  await complaint.populate([
    { path: "user", select: "name email" },
    { path: "handledBy", select: "name" },
  ]);
  res.json({ success: true, complaint });
};

// POST /api/complaints  (user)
export const createComplaint = async (req, res) => {
  const { title, description, category, priority } = req.body;
  const complaint = await Complaint.create({
    title,
    description,
    category,
    priority,
    user: req.user._id,
  });
  res.status(201).json({ success: true, complaint });
};

// PUT /api/complaints/:id  (owner, only while Open)
export const updateComplaint = async (req, res) => {
  const complaint = await findAccessibleComplaint(req.params.id, req.user);
  if (!complaint.user.equals(req.user._id)) {
    throw new ApiError(403, "You can only edit your own complaints");
  }
  assertOpen(complaint, "edited");

  const { title, description, category, priority } = req.body;
  Object.assign(complaint, { title, description, category, priority });
  await complaint.save();

  res.json({ success: true, complaint });
};

// DELETE /api/complaints/:id  (owner, only while Open)
export const deleteComplaint = async (req, res) => {
  const complaint = await findAccessibleComplaint(req.params.id, req.user);
  if (!complaint.user.equals(req.user._id)) {
    throw new ApiError(403, "You can only delete your own complaints");
  }
  assertOpen(complaint, "deleted");

  await complaint.deleteOne();
  res.json({ success: true, message: "Complaint deleted" });
};

// PATCH /api/complaints/:id/status  (admin)
export const updateStatus = async (req, res) => {
  const { status, resolutionNote } = req.body;

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new ApiError(404, "Complaint not found");

  if (resolutionNote !== undefined) complaint.resolutionNote = resolutionNote;

  if ((status === "Resolved" || status === "Closed") && !complaint.resolutionNote) {
    throw new ApiError(400, "Validation failed", [
      { field: "resolutionNote", message: `A resolution note is required to mark a complaint as ${status}` },
    ]);
  }

  complaint.status = status;
  complaint.handledBy = req.user._id;
  await complaint.save();
  await complaint.populate([
    { path: "user", select: "name email" },
    { path: "handledBy", select: "name" },
  ]);

  res.json({ success: true, complaint });
};

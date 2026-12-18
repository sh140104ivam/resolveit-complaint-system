import mongoose from "mongoose";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants.js";
import { nextSequence } from "./Counter.js";

const complaintSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, index: true },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [20, "Description must be at least 20 characters"],
      maxlength: [1000, "Description must be at most 1000 characters"],
    },
    category: { type: String, enum: CATEGORIES, required: [true, "Category is required"] },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    status: { type: String, enum: STATUSES, default: "Open" },
    resolutionNote: { type: String, trim: true, maxlength: 1000, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // admin who last updated the status
  },
  { timestamps: true }
);

// Assign a human-friendly ticket ID the first time a complaint is saved.
complaintSchema.pre("validate", async function () {
  if (this.isNew && !this.ticketId) {
    const seq = await nextSequence("complaint");
    this.ticketId = `RIT-${String(seq).padStart(5, "0")}`;
  }
});

complaintSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Complaint", complaintSchema);

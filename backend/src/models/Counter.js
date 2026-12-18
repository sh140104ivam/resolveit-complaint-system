import mongoose from "mongoose";

// Tiny auto-increment helper used to generate sequential ticket IDs (RIT-00001, RIT-00002, ...).
// $inc is atomic in MongoDB, so two simultaneous requests never receive the same number.
const counterSchema = new mongoose.Schema({
  _id: { type: String },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

export const nextSequence = async (name) => {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  return counter.seq;
};

export default Counter;

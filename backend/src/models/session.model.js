import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    userId: String,
    mode: String,
    startedAt: Date,
    endedAt: Date
  },
  { timestamps: true }
);

export const Session = mongoose.models.Session || mongoose.model("Session", sessionSchema);


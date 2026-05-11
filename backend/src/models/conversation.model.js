import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    userId: String,
    sessionId: String,
    message: String,
    response: String,
    mode: String
  },
  { timestamps: true }
);

export const Conversation =
  mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema);


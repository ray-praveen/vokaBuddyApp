import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true
    },
    childName: {
      type: String,
      default: ""
    },
    otp: {
      type: String,
      default: null
    },
    otpExpiry: {
      type: Date,
      default: null
    },
    preferredMode: {
      type: String,
      enum: ["bedtime", "story", "study"],
      default: "story"
    },
    subscription: {
      isPremium: {
        type: Boolean,
        default: false
      },
      plan: {
        type: String,
        default: "free"
      },
      provider: {
        type: String,
        default: "none"
      },
      expiryDate: {
        type: Date,
        default: null
      },
      lastReceipt: {
        type: String,
        default: ""
      }
    },
    usage: {
      dailyStoryCount: {
        type: Number,
        default: 0
      },
      dailyStoryDate: {
        type: String,
        default: ""
      }
    }
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);

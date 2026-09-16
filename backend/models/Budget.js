import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    // the monthly spending limit for this category
    limit: {
      type: Number,
      required: true,
      min: [0, "Limit cannot be negative"],
    },

    // stored as the first day of the month this budget applies to,
    // e.g. new Date(2026, 8, 1) for September 2026
    month: {
      type: Date,
      required: true,
    },

    // percentage of the limit at which we consider the user "close" to
    // going over (used for a softer, non-blocking warning)
    alertThreshold: {
      type: Number,
      default: 80,
      min: 1,
      max: 100,
    },
  },
  { timestamps: true }
);

// one budget per category per month per user
budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });

const Budget = mongoose.model("Budget", budgetSchema);
export default Budget;
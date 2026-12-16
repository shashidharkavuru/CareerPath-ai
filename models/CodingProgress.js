// models/CodingProgress.js
// One document per (student, solved question). Document exists = question solved.

const mongoose = require("mongoose");

const codingProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
  },
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "CodingQuestion",
    required: [true, "Question is required"],
  },
  solvedAt: {
    type: Date,
    default: Date.now,
  },
});

// A student can solve each question only once. Also speeds up "my solved questions".
codingProgressSchema.index({ user: 1, question: 1 }, { unique: true });

const CodingProgress = mongoose.model("CodingProgress", codingProgressSchema);

module.exports = { CodingProgress };

// models/AptitudeAttempt.js
// One document per test a student takes. Answers are embedded and hold a
// SNAPSHOT of each question, so history never changes if the seed changes.

const mongoose = require("mongoose");

const ATTEMPT_STATUSES = ["in-progress", "submitted", "expired"];
const GRACE_SECONDS = 30; // network delay allowance after expiresAt

// One question in this attempt, copied at start (options in shuffled order)
const answerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: "AptitudeQuestion", required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, required: true },
    questionText: { type: String, required: true },
    options: { type: [String], required: true },
    // Hidden by default: only the results page asks for these
    correctIndex: { type: Number, required: true, min: 0, max: 3, select: false },
    explanation: { type: String, required: true, select: false },
    selectedIndex: { type: Number, min: 0, max: 3, default: null },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const aptitudeAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    topic: { type: String, required: true }, // a topic code, or "mixed"
    status: { type: String, enum: ATTEMPT_STATUSES, default: "in-progress" },
    answers: {
      type: [answerSchema],
      validate: {
        validator: (list) => list.length >= 1 && list.length <= 20,
        message: "An attempt must have 1 to 20 questions",
      },
    },
    score: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 1 },
    timeLimitSeconds: { type: Number, required: true, min: 60 },
    startedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true }, // startedAt + timeLimitSeconds
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// History, newest first
aptitudeAttemptSchema.index({ user: 1, submittedAt: -1 });
// "Do I have a test in progress?"
aptitudeAttemptSchema.index({ user: 1, status: 1 });

const AptitudeAttempt = mongoose.model("AptitudeAttempt", aptitudeAttemptSchema);

module.exports = { AptitudeAttempt, ATTEMPT_STATUSES, GRACE_SECONDS };

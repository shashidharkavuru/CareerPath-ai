// models/AptitudeQuestion.js
// One multiple-choice aptitude question (shared by all students).
// Seeded from data/aptitudeQuestions.js. correctIndex is hidden by default.

const mongoose = require("mongoose");
const { DIFFICULTIES } = require("./CodingQuestion");

// value -> label + icon name (views/partials/icon.ejs). Order = order on the page.
const APTITUDE_TOPICS = [
  { value: "percentages", label: "Percentages", icon: "percent" },
  { value: "profit-loss", label: "Profit and Loss", icon: "trending" },
  { value: "time-work", label: "Time and Work", icon: "briefcase" },
  { value: "time-speed-distance", label: "Time, Speed and Distance", icon: "gauge" },
  { value: "probability", label: "Probability", icon: "dice" },
  { value: "permutations-combinations", label: "Permutations and Combinations", icon: "shuffle" },
  { value: "number-systems", label: "Number Systems", icon: "hash" },
  { value: "logical-reasoning", label: "Logical Reasoning", icon: "brain" },
  { value: "puzzles", label: "Puzzles", icon: "puzzle" },
  { value: "verbal-ability", label: "Verbal Ability", icon: "book" },
];

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const aptitudeQuestionSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [SLUG_PATTERN, "Invalid slug"],
    },
    topic: {
      type: String,
      required: true,
      enum: APTITUDE_TOPICS.map((t) => t.value),
    },
    difficulty: {
      type: String,
      required: true,
      enum: DIFFICULTIES.map((d) => d.value),
    },
    question: { type: String, required: true, trim: true, maxlength: 600 },
    options: {
      type: [{ type: String, trim: true, maxlength: 150 }],
      validate: {
        validator: (list) => list.length === 4 && list.every((o) => o.length > 0),
        message: "Exactly 4 non-empty options are required",
      },
    },
    // Position (0-3) of the right option. select:false = never loaded unless asked.
    correctIndex: { type: Number, required: true, min: 0, max: 3, select: false },
    explanation: { type: String, required: true, trim: true, maxlength: 800 },
    order: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// "All questions of one topic, in order"
aptitudeQuestionSchema.index({ topic: 1, order: 1 });

const AptitudeQuestion = mongoose.model("AptitudeQuestion", aptitudeQuestionSchema);

module.exports = { AptitudeQuestion, APTITUDE_TOPICS };

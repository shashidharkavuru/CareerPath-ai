// models/CodingQuestion.js
// One document per coding question (shared by all students). Seeded from data/codingQuestions.js.

const mongoose = require("mongoose");

// Stored value -> label shown in the UI. Order here = order on the coding page.
const CODING_TOPICS = [
  { value: "arrays", label: "Arrays" },
  { value: "strings", label: "Strings" },
  { value: "two-pointers", label: "Two Pointers" },
  { value: "sliding-window", label: "Sliding Window" },
  { value: "binary-search", label: "Binary Search" },
  { value: "sorting", label: "Sorting" },
  { value: "hash-maps", label: "Hash Maps" },
  { value: "recursion", label: "Recursion" },
  { value: "linked-lists", label: "Linked Lists" },
  { value: "stacks-queues", label: "Stacks and Queues" },
  { value: "trees", label: "Trees" },
  { value: "graphs", label: "Graphs" },
  { value: "dynamic-programming", label: "Dynamic Programming" },
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Checks that an array has between min and max items
function lengthBetween(min, max) {
  return {
    validator: (list) => list.length >= min && list.length <= max,
    message: `Must have between ${min} and ${max} items`,
  };
}

// Embedded sub-document: one input/output example
const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true, trim: true, maxlength: 300 },
    output: { type: String, required: true, trim: true, maxlength: 300 },
    explanation: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false }
);

const codingQuestionSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [SLUG_PATTERN, "Slug may contain only lowercase letters, numbers and single hyphens"],
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    topic: {
      type: String,
      required: true,
      enum: { values: CODING_TOPICS.map((t) => t.value), message: "Invalid topic" },
    },
    difficulty: {
      type: String,
      required: true,
      enum: { values: DIFFICULTIES.map((d) => d.value), message: "Invalid difficulty" },
    },
    statement: { type: String, required: true, trim: true, maxlength: 2000 },
    examples: { type: [exampleSchema], validate: lengthBetween(1, 3) },
    hints: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      validate: lengthBetween(1, 3),
    },
    approach: { type: String, required: true, trim: true, maxlength: 2000 },
    timeComplexity: { type: String, required: true, trim: true, maxlength: 50 },
    spaceComplexity: { type: String, required: true, trim: true, maxlength: 50 },
    order: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// Filters on the coding page: topic, then difficulty, in order
codingQuestionSchema.index({ topic: 1, difficulty: 1, order: 1 });

const CodingQuestion = mongoose.model("CodingQuestion", codingQuestionSchema);

module.exports = { CodingQuestion, CODING_TOPICS, DIFFICULTIES };

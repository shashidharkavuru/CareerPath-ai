// models/PlacementExperience.js
// One placement drive, described by a student who attended it.
// Shared with every logged-in student. Typed in by students only: nothing is seeded.

const mongoose = require("mongoose");

const DRIVE_TYPES = [
  { value: "campus", label: "Campus drive" },
  { value: "off-campus", label: "Off-campus drive" },
  { value: "internship", label: "Internship drive" },
];

const ROUND_TYPES = [
  { value: "aptitude", label: "Aptitude test" },
  { value: "coding", label: "Coding test" },
  { value: "technical", label: "Technical interview" },
  { value: "group-discussion", label: "Group discussion" },
  { value: "hr", label: "HR interview" },
  { value: "other", label: "Other round" },
];

const RESULTS = [
  { value: "selected", label: "Selected" },
  { value: "not-selected", label: "Not selected" },
  { value: "waiting", label: "Waiting for result" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

const BACKLOG_RULES = [
  { value: "not-mentioned", label: "Not mentioned" },
  { value: "no", label: "Not allowed" },
  { value: "yes", label: "Allowed" },
];

const FIRST_DRIVE_YEAR = 2015;
const MAX_ROUNDS = 5;
const MAX_TOPICS = 10;

const values = (list) => list.map((item) => item.value);

// One round of the drive, in the order it happened
const roundSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, enum: values(ROUND_TYPES) },
    topics: {
      type: [{ type: String, trim: true, maxlength: [40, "Each topic must be at most 40 characters"] }],
      validate: { validator: (list) => list.length <= MAX_TOPICS, message: `At most ${MAX_TOPICS} topics per round` },
    },
    notes: { type: String, trim: true, maxlength: [500, "Round notes must be at most 500 characters"] },
  },
  { _id: false }
);

const nameField = (label) => ({
  type: String,
  required: [true, `${label} is required`],
  trim: true,
  minlength: [2, `${label} must be at least 2 characters`],
  maxlength: [80, `${label} must be at most 80 characters`],
});

const experienceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // the author
    company: nameField("Company"),
    role: nameField("Role"),
    driveYear: {
      type: Number,
      required: [true, "Drive year is required"],
      min: [FIRST_DRIVE_YEAR, `Drive year must be ${FIRST_DRIVE_YEAR} or later`],
      validate: [
        { validator: Number.isInteger, message: "Drive year must be a whole number" },
        { validator: (year) => year <= new Date().getFullYear(), message: "Drive year cannot be in the future" },
      ],
    },
    driveType: { type: String, enum: values(DRIVE_TYPES), default: "campus" },
    eligibility: {
      minCgpa: {
        type: Number,
        min: [0, "Minimum CGPA must be between 0 and 10"],
        max: [10, "Minimum CGPA must be between 0 and 10"],
      },
      backlogsAllowed: { type: String, enum: values(BACKLOG_RULES), default: "not-mentioned" },
    },
    rounds: {
      type: [roundSchema],
      validate: {
        validator: (list) => list.length >= 1 && list.length <= MAX_ROUNDS,
        message: `Add at least 1 round (at most ${MAX_ROUNDS})`,
      },
    },
    result: { type: String, enum: values(RESULTS), default: "prefer-not-to-say" },
    tips: { type: String, trim: true, maxlength: [1000, "Tips must be at most 1000 characters"] },
    anonymous: { type: Boolean, default: true }, // hide the author's name from other students
  },
  { timestamps: true }
);

// Company search and "newest drives first"
experienceSchema.index({ company: 1, driveYear: -1 });
// "My posts" and the daily posting limit
experienceSchema.index({ user: 1, createdAt: -1 });

const PlacementExperience = mongoose.model("PlacementExperience", experienceSchema);

module.exports = {
  PlacementExperience,
  DRIVE_TYPES,
  ROUND_TYPES,
  RESULTS,
  BACKLOG_RULES,
  FIRST_DRIVE_YEAR,
  MAX_ROUNDS,
};

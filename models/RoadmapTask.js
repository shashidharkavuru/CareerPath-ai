// models/RoadmapTask.js
// One document per roadmap task (shared by all students). Seeded from data/roadmapContent.js.

const mongoose = require("mongoose");

// Stored value → label shown in the UI
const ROADMAP_CATEGORIES = [
  { value: "programming", label: "Programming" },
  { value: "cs-fundamentals", label: "CS Fundamentals" },
  { value: "dsa", label: "DSA" },
  { value: "web-development", label: "Web Development" },
  { value: "projects", label: "Projects" },
  { value: "career", label: "Career" },
  { value: "communication", label: "Communication" },
  { value: "aptitude", label: "Aptitude" },
];

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const roadmapTaskSchema = new mongoose.Schema(
  {
    roadmap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Roadmap",
      required: [true, "Roadmap is required"],
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [SLUG_PATTERN, "Slug may contain only lowercase letters, numbers and single hyphens"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [500, "Description must be at most 500 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ROADMAP_CATEGORIES.map((category) => category.value),
        message: "Invalid category",
      },
    },
    order: {
      type: Number,
      required: [true, "Order is required"],
      min: [1, "Order starts at 1"],
    },
  },
  { timestamps: true }
);

// "All tasks of this year, in order" is our most common query
roadmapTaskSchema.index({ roadmap: 1, order: 1 });

const RoadmapTask = mongoose.model("RoadmapTask", roadmapTaskSchema);

module.exports = { RoadmapTask, ROADMAP_CATEGORIES };
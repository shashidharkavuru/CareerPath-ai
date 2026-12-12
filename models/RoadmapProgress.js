// models/RoadmapProgress.js
// One document per (student, completed task). Document exists = task completed.

const mongoose = require("mongoose");

const roadmapProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RoadmapTask",
    required: [true, "Task is required"],
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
});

// A student can complete each task only once. Also speeds up "this student's progress" queries.
roadmapProgressSchema.index({ user: 1, task: 1 }, { unique: true });

const RoadmapProgress = mongoose.model("RoadmapProgress", roadmapProgressSchema);

module.exports = { RoadmapProgress };
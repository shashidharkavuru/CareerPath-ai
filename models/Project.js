// models/Project.js
// A student's own project (portfolio checklist). Each document belongs to one user.

const mongoose = require("mongoose");

const PROJECT_STATUSES = [
  { value: "idea", label: "Idea" },
  { value: "building", label: "Building" },
  { value: "completed", label: "Completed" },
];

// Only https:// links are stored. Blocks "javascript:" links (XSS) in <a href>.
function isHttpsUrl(value) {
  if (!value) return true; // links are optional
  try {
    return new URL(value).protocol === "https:";
  } catch (error) {
    return false;
  }
}

const httpsLink = {
  type: String,
  trim: true,
  maxlength: [300, "Link is too long"],
  validate: { validator: isHttpsUrl, message: "Link must start with https://" },
};

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [2, "Title must be at least 2 characters"],
      maxlength: [80, "Title must be at most 80 characters"],
    },
    description: { type: String, trim: true, maxlength: [500, "Description must be at most 500 characters"] },
    techStack: {
      type: [{ type: String, trim: true, maxlength: [30, "Each technology must be at most 30 characters"] }],
      validate: { validator: (list) => list.length <= 10, message: "At most 10 technologies" },
    },
    status: { type: String, enum: PROJECT_STATUSES.map((s) => s.value), default: "idea" },
    githubUrl: httpsLink,
    liveUrl: httpsLink,
    completedAt: { type: Date, default: null }, // set by the service when status becomes "completed"
  },
  { timestamps: true }
);

// "My projects, most recently changed first"
projectSchema.index({ user: 1, updatedAt: -1 });

const Project = mongoose.model("Project", projectSchema);

module.exports = { Project, PROJECT_STATUSES, isHttpsUrl, httpsLink };

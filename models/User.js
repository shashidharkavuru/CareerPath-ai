// models/User.js
// Mongoose model for students: login details + embedded profile.

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// ---------- Allowed values: stored value → label shown in the UI ----------
const BRANCHES = [
  { value: "cse", label: "CSE" },
  { value: "it", label: "IT" },
  { value: "ai-ds", label: "AI & DS" },
  { value: "ece", label: "ECE" },
  { value: "eee", label: "EEE" },
  { value: "mechanical", label: "Mechanical" },
  { value: "civil", label: "Civil" },
  { value: "other", label: "Other" },
];

const CAREER_GOALS = [
  { value: "software-engineer", label: "Software Engineer" },
  { value: "full-stack-developer", label: "Full-Stack Developer" },
  { value: "web-developer", label: "Web Developer" },
  { value: "data-scientist", label: "Data Scientist" },
  { value: "ai-ml-engineer", label: "AI/ML Engineer" },
  { value: "mobile-developer", label: "Mobile Developer" },
  { value: "cloud-devops-engineer", label: "Cloud/DevOps Engineer" },
  { value: "undecided", label: "Not decided yet" },
];

const BCRYPT_SALT_ROUNDS = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LIST_ITEMS = 15;

// ---------- Schema ----------
const userSchema = new mongoose.Schema(
  {
    // --- Account fields (filled at registration) ---
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name must be at most 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email is too long"],
      match: [EMAIL_PATTERN, "Please enter a valid email address"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    year: {
      type: Number,
      required: [true, "Current B.Tech year is required"],
      min: [1, "Year must be between 1 and 4"],
      max: [4, "Year must be between 1 and 4"],
      validate: {
        validator: Number.isInteger,
        message: "Year must be a whole number",
      },
    },

    // --- Profile fields (filled later on the profile page) ---
    college: {
      type: String,
      trim: true,
      maxlength: [100, "College name must be at most 100 characters"],
    },
    branch: {
      type: String,
      enum: {
        values: BRANCHES.map((branch) => branch.value),
        message: "Please choose a valid branch",
      },
    },
    languages: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      validate: {
        validator: (list) => list.length <= MAX_LIST_ITEMS,
        message: `You can add at most ${MAX_LIST_ITEMS} programming languages`,
      },
    },
    skills: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      validate: {
        validator: (list) => list.length <= MAX_LIST_ITEMS,
        message: `You can add at most ${MAX_LIST_ITEMS} skills`,
      },
    },
    careerGoal: {
      type: String,
      enum: {
        values: CAREER_GOALS.map((goal) => goal.value),
        message: "Please choose a valid career goal",
      },
    },

    // --- Placement readiness (optional, typed by the student) ---
    cgpa: {
      type: Number,
      min: [0, "CGPA must be between 0 and 10"],
      max: [10, "CGPA must be between 0 and 10"],
    },
    activeBacklogs: {
      type: Number,
      default: 0,
      min: [0, "Active backlogs must be between 0 and 30"],
      max: [30, "Active backlogs must be between 0 and 30"],
      validate: { validator: Number.isInteger, message: "Active backlogs must be a whole number" },
    },
  },
  { timestamps: true }
);

// ---------- Password helpers ----------

// Turns a plain password into a bcrypt hash. Used at registration.
userSchema.statics.hashPassword = function (plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
};

// Checks a login attempt against the stored hash.
// The user must be loaded with .select("+passwordHash"), because the field is hidden by default.
userSchema.methods.comparePassword = function (plainPassword) {
  if (!this.passwordHash) {
    throw new Error("passwordHash not loaded. Query with .select('+passwordHash').");
  }
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// ---------- Model ----------
const User = mongoose.model("User", userSchema);

module.exports = { User, BRANCHES, CAREER_GOALS };

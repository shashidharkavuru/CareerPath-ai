// models/InternshipApplication.js
// One internship a student is applying to. Typed in by the student: nothing is seeded.

const mongoose = require("mongoose");
const { httpsLink } = require("./Project");

const APPLICATION_STATUSES = [
  { value: "wishlist", label: "Wishlist" },
  { value: "applied", label: "Applied" },
  { value: "online-test", label: "Online test" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

const APPLICATION_SOURCES = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "internshala", label: "Internshala" },
  { value: "campus", label: "Campus placement cell" },
  { value: "referral", label: "Referral" },
  { value: "company-site", label: "Company website" },
  { value: "other", label: "Other" },
];

const nameField = (label) => ({
  type: String,
  required: [true, `${label} is required`],
  trim: true,
  minlength: [2, `${label} must be at least 2 characters`],
  maxlength: [80, `${label} must be at most 80 characters`],
});

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: nameField("Company"),
    role: nameField("Role"),
    source: { type: String, enum: APPLICATION_SOURCES.map((s) => s.value), default: "other" },
    status: { type: String, enum: APPLICATION_STATUSES.map((s) => s.value), default: "wishlist" },
    appliedOn: { type: Date, default: null },
    deadline: { type: Date, default: null },
    link: httpsLink,
    notes: { type: String, trim: true, maxlength: [500, "Notes must be at most 500 characters"] },
  },
  { timestamps: true }
);

// "My applications by stage"
applicationSchema.index({ user: 1, status: 1 });

const InternshipApplication = mongoose.model("InternshipApplication", applicationSchema);

module.exports = { InternshipApplication, APPLICATION_STATUSES, APPLICATION_SOURCES };

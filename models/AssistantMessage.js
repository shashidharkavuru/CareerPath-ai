// models/AssistantMessage.js
// One question a student asked the AI Career Assistant, and the answer it got.

const mongoose = require("mongoose");

const assistantMessageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: {
      type: String,
      required: [true, "Please type a question"],
      trim: true,
      minlength: [5, "Question must be at least 5 characters"],
      maxlength: [1000, "Question must be at most 1000 characters"],
    },
    answer: { type: String, required: true },
    model: { type: String, required: true }, // which Gemini model answered
  },
  { timestamps: true }
);

// "My questions, newest first" and "how many today?"
assistantMessageSchema.index({ user: 1, createdAt: -1 });

const AssistantMessage = mongoose.model("AssistantMessage", assistantMessageSchema);

module.exports = { AssistantMessage };

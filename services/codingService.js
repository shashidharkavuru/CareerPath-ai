// services/codingService.js
// Coding practice progress for one student, calculated from real data.

const { CodingQuestion } = require("../models/CodingQuestion");
const { CodingProgress } = require("../models/CodingProgress");

function toPercent(done, total) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

// Set of question ids (as strings) that this student has solved
async function getSolvedQuestionIds(userId) {
  const progress = await CodingProgress.find({ user: userId }).select("question").lean();
  return new Set(progress.map((item) => item.question.toString()));
}

// Numbers for the dashboard card
async function getCodingSummary(userId) {
  const [total, solved] = await Promise.all([
    CodingQuestion.countDocuments(),
    CodingProgress.countDocuments({ user: userId }),
  ]);
  return { solved, total, percent: toPercent(solved, total) };
}

module.exports = { getSolvedQuestionIds, getCodingSummary };

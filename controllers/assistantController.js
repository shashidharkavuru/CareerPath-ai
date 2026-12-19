// controllers/assistantController.js
// AI Career Assistant page: show history, ask a question.

const { User } = require("../models/User");
const assistant = require("../services/assistantService");
const { formatDateTime } = require("../services/aptitudeStatsService");

// Error code -> [HTTP status, message for the student]
const ERRORS = {
  "invalid-question": [400, "Please type a question between 5 and 1000 characters."],
  "daily-limit": [429, `You have used all ${assistant.DAILY_LIMIT} questions for today. Your limit resets at midnight (IST).`],
  cooldown: [429, "Please wait a few seconds before asking another question."],
  "rate-limited": [429, "The free AI service has reached its limit for now. Please try again later. Google's daily limits reset at about 1:30 pm IST."],
  "not-configured": [503, "The AI assistant is not set up yet: the server has no Gemini API key."],
  timeout: [503, "The AI took too long to answer. Please try again."],
  unavailable: [503, "The AI service could not be reached. Please try again in a moment."],
  empty: [503, "The AI returned an empty answer. Please rephrase your question and try again."],
};

const EXAMPLES = [
  "Which skills should I focus on this year for my career goal?",
  "Suggest two project ideas that would strengthen my resume.",
  "How should I prepare for my first internship interview?",
];

async function renderPage(req, res, { status = 200, question = "", error = null } = {}) {
  const [usage, messages] = await Promise.all([
    assistant.getUsage(req.session.userId),
    assistant.listRecent(req.session.userId),
  ]);
  return res.status(status).render("pages/assistant", {
    title: "AI Career Assistant",
    hideChatWidget: true, // this page already is the assistant
    usage,
    examples: EXAMPLES,
    question,
    error,
    messages: messages.map((m) => ({ ...m, dateText: formatDateTime(m.createdAt) })),
  });
}

// GET /assistant
function showAssistant(req, res) {
  return renderPage(req, res);
}

// POST /assistant   (form field: question)
async function askQuestion(req, res) {
  const user = await User.findById(req.session.userId).select("year branch careerGoal skills languages").lean();
  if (!user) return res.redirect("/login");

  const result = await assistant.askAssistant(user, req.body.question);
  if (result.error) {
    const [status, text] = errorFor(result);
    // Re-show the page with the typed question kept, so nothing is lost
    return renderPage(req, res, { status, question: req.body.question, error: text });
  }
  return res.redirect("/assistant#latest"); // PRG: refresh will not ask again
}

// Turns a service error into [HTTP status, message]. Shared by the page and the chat widget.
function errorFor(result) {
  const [status, message] = ERRORS[result.error] || [500, "Something went wrong. Please try again."];
  const text = result.error === "cooldown" ? `Please wait ${result.waitSeconds} seconds before asking again.` : message;
  return [status, text];
}

// GET /assistant/usage.json   (chat widget: "18 of 20 left today")
async function usageJson(req, res) {
  const usage = await assistant.getUsage(req.session.userId);
  return res.json({ remaining: usage.remaining, limit: usage.limit });
}

// POST /assistant/ask.json   (chat widget; same limits and rules as the page)
async function askQuestionJson(req, res) {
  const user = await User.findById(req.session.userId).select("year branch careerGoal skills languages").lean();
  if (!user) return res.status(401).json({ error: "Please log in again." });

  const result = await assistant.askAssistant(user, req.body.question);
  if (result.error) {
    const [status, text] = errorFor(result);
    return res.status(status).json({ error: text });
  }
  const usage = await assistant.getUsage(req.session.userId);
  return res.json({ answer: result.message.answer, remaining: usage.remaining, limit: usage.limit });
}

module.exports = { showAssistant, askQuestion, usageJson, askQuestionJson, ERRORS };
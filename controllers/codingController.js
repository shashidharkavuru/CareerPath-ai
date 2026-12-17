// controllers/codingController.js
// Coding practice: question list with filters, question page, mark solved / not solved.

const { CodingQuestion, CODING_TOPICS, DIFFICULTIES } = require("../models/CodingQuestion");
const { CodingProgress } = require("../models/CodingProgress");
const { getSolvedQuestionIds } = require("../services/codingService");

const TOPIC_VALUES = CODING_TOPICS.map((topic) => topic.value);
const DIFFICULTY_VALUES = DIFFICULTIES.map((difficulty) => difficulty.value);
const STATUS_VALUES = ["solved", "unsolved"];
const TOPIC_LABELS = Object.fromEntries(CODING_TOPICS.map((t) => [t.value, t.label]));
const DIFFICULTY_LABELS = Object.fromEntries(DIFFICULTIES.map((d) => [d.value, d.label]));
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function renderNotFound(res) {
  return res.status(404).render("pages/404", { title: "Page not found" });
}

// Keep only allowed filter values. Anything else (typos, arrays, attacks) means "all".
function parseFilters(query) {
  const pick = (value, allowed) => (allowed.includes(value) ? value : "");
  return {
    topic: pick(query.topic, TOPIC_VALUES),
    difficulty: pick(query.difficulty, DIFFICULTY_VALUES),
    status: pick(query.status, STATUS_VALUES),
  };
}

// GET /coding
async function listQuestions(req, res) {
  const filters = parseFilters(req.query);

  // Topic and difficulty are filtered in MongoDB (uses the topic/difficulty/order index)
  const dbFilter = {};
  if (filters.topic) dbFilter.topic = filters.topic;
  if (filters.difficulty) dbFilter.difficulty = filters.difficulty;

  const [questions, solvedIds, totalQuestions] = await Promise.all([
    CodingQuestion.find(dbFilter).select("slug title topic difficulty order").sort({ order: 1 }).lean(),
    getSolvedQuestionIds(req.session.userId),
    CodingQuestion.countDocuments(),
  ]);

  // Solved status lives in another collection, so that filter runs here
  const items = questions
    .map((question) => ({
      slug: question.slug,
      title: question.title,
      topic: question.topic,
      difficulty: question.difficulty,
      difficultyLabel: DIFFICULTY_LABELS[question.difficulty] || question.difficulty,
      solved: solvedIds.has(question._id.toString()),
    }))
    .filter((item) => !filters.status || (filters.status === "solved") === item.solved);

  // Group by topic, in the same order as CODING_TOPICS
  const groups = CODING_TOPICS.map((topic) => {
    const topicItems = items.filter((item) => item.topic === topic.value);
    return {
      label: topic.label,
      questions: topicItems,
      solvedCount: topicItems.filter((item) => item.solved).length,
    };
  }).filter((group) => group.questions.length > 0);

  return res.render("pages/coding", {
    title: "Coding practice",
    groups,
    filters,
    topics: CODING_TOPICS,
    difficulties: DIFFICULTIES,
    solvedTotal: solvedIds.size,
    totalQuestions,
  });
}

// GET /coding/:slug
async function showQuestion(req, res) {
  const { slug } = req.params;
  if (!SLUG_PATTERN.test(slug)) return renderNotFound(res);

  const question = await CodingQuestion.findOne({ slug }).lean();
  if (!question) return renderNotFound(res);

  const solved = await CodingProgress.exists({ user: req.session.userId, question: question._id });

  return res.render("pages/codingQuestion", {
    title: question.title,
    question,
    topicLabel: TOPIC_LABELS[question.topic] || question.topic,
    difficultyLabel: DIFFICULTY_LABELS[question.difficulty] || question.difficulty,
    solved: Boolean(solved),
  });
}

// Returns the question's _id for a valid, existing slug, otherwise null
async function findQuestionId(slug) {
  if (!SLUG_PATTERN.test(slug)) return null;
  const question = await CodingQuestion.findOne({ slug }).select("_id").lean();
  return question ? question._id : null;
}

// POST /coding/:slug/solve
async function markSolved(req, res) {
  const questionId = await findQuestionId(req.params.slug);
  if (!questionId) return renderNotFound(res);

  try {
    // Insert only if not solved yet (safe to repeat)
    await CodingProgress.updateOne(
      { user: req.session.userId, question: questionId },
      { $setOnInsert: { solvedAt: new Date() } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error; // two clicks at once: already solved = fine
  }
  return res.redirect(`/coding/${req.params.slug}`);
}

// POST /coding/:slug/unsolve
async function markUnsolved(req, res) {
  const questionId = await findQuestionId(req.params.slug);
  if (!questionId) return renderNotFound(res);

  await CodingProgress.deleteOne({ user: req.session.userId, question: questionId });
  return res.redirect(`/coding/${req.params.slug}`);
}

module.exports = { listQuestions, showQuestion, markSolved, markUnsolved };

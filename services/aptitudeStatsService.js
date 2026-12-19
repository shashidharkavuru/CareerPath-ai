// services/aptitudeStatsService.js
// Numbers for the aptitude pages and the dashboard card.
// The maths lives in pure functions (no database), so it is easy to test.

const { AptitudeQuestion, APTITUDE_TOPICS } = require("../models/AptitudeQuestion");
const { AptitudeAttempt } = require("../models/AptitudeAttempt");
const { expireOverdueAttempts, topicLabel } = require("./aptitudeService");

const MIN_ANSWERS_FOR_VERDICT = 4; // fewer answers in a topic = "Not enough data"
const STRONG_FROM = 75; // accuracy % at or above = strong
const WEAK_BELOW = 50; // accuracy % below = needs work
const TREND_LENGTH = 10; // tests shown on the score graph

function toPercent(part, whole) {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

// 375 -> "6m 15s"
function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
}

// Date shown in Indian time, whatever time zone the server runs in
function formatDateTime(date) {
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Counts answered and correct questions in a list of answers
function countAnswers(answers) {
  let answered = 0;
  let correct = 0;
  for (const answer of answers) {
    if (answer.selectedIndex !== null && answer.selectedIndex !== undefined) {
      answered += 1;
      if (answer.isCorrect) correct += 1;
    }
  }
  return { answered, correct };
}

// One attempt -> the fields the views need
function describeAttempt(attempt) {
  const isSubmitted = attempt.status === "submitted";
  const { answered, correct } = countAnswers(attempt.answers || []);
  // Cap at the limit: a submit inside the grace period still shows the full time
  const takenSeconds = isSubmitted
    ? Math.min(
        attempt.timeLimitSeconds,
        Math.round((new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 1000)
      )
    : null;
  return {
    id: String(attempt._id),
    topic: attempt.topic,
    label: topicLabel(attempt.topic),
    status: attempt.status,
    score: attempt.score,
    total: attempt.total,
    percent: toPercent(attempt.score, attempt.total),
    answered,
    correct,
    accuracy: answered > 0 ? toPercent(correct, answered) : null,
    timeTaken: takenSeconds === null ? null : formatDuration(takenSeconds),
    timeLimit: formatDuration(attempt.timeLimitSeconds),
    date: formatDateTime(attempt.submittedAt || attempt.startedAt),
  };
}

// Headline numbers. Only submitted tests count; expired ones are listed but not averaged.
function summarize(attempts) {
  const submitted = attempts.filter((a) => a.status === "submitted");
  const percents = submitted.map((a) => toPercent(a.score, a.total));
  const { answered, correct } = countAnswers(submitted.flatMap((a) => a.answers || []));
  const hasTests = percents.length > 0;
  return {
    testsTaken: submitted.length,
    averageScore: hasTests ? Math.round(percents.reduce((sum, p) => sum + p, 0) / percents.length) : null,
    bestScore: hasTests ? Math.max(...percents) : null,
    accuracy: answered > 0 ? toPercent(correct, answered) : null,
  };
}

// Accuracy per topic, counting answers from topic tests AND mixed tests
function topicAccuracy(attempts) {
  const tally = {}; // { percentages: { answered: 6, correct: 5 } }
  for (const attempt of attempts) {
    if (attempt.status !== "submitted") continue;
    for (const answer of attempt.answers || []) {
      const t = (tally[answer.topic] ||= { answered: 0, correct: 0 });
      const counted = countAnswers([answer]);
      t.answered += counted.answered;
      t.correct += counted.correct;
    }
  }
  return APTITUDE_TOPICS.map((topic) => {
    const { answered = 0, correct = 0 } = tally[topic.value] || {};
    const accuracy = answered > 0 ? toPercent(correct, answered) : null;
    let verdict = "not-enough";
    if (answered >= MIN_ANSWERS_FOR_VERDICT) {
      verdict = accuracy >= STRONG_FROM ? "strong" : accuracy < WEAK_BELOW ? "weak" : "average";
    }
    return { value: topic.value, label: topic.label, answered, correct, accuracy, verdict };
  });
}

// Last few submitted tests, oldest first, for the score graph
function scoreTrend(attempts) {
  return attempts
    .filter((a) => a.status === "submitted")
    .slice(0, TREND_LENGTH) // attempts arrive newest first
    .reverse()
    .map((a) => ({ label: topicLabel(a.topic), percent: toPercent(a.score, a.total) }));
}

// Best score and number of tests per topic (topic tests only), for the topic cards
function bestByTopic(attempts) {
  const best = {};
  for (const a of attempts) {
    if (a.status !== "submitted" || a.topic === "mixed") continue;
    const entry = (best[a.topic] ||= { tests: 0, best: 0 });
    entry.tests += 1;
    entry.best = Math.max(entry.best, toPercent(a.score, a.total));
  }
  return best;
}

// Last few submitted tests, oldest first, for the score graph
function scoreTrend(attempts) {
  return attempts
    .filter((a) => a.status === "submitted")
    .slice(0, TREND_LENGTH) // attempts arrive newest first
    .reverse()
    .map((a) => ({ label: topicLabel(a.topic), percent: toPercent(a.score, a.total) }));
}

// Best score and number of tests per topic (topic tests only), for the topic cards
function bestByTopic(attempts) {
  const best = {};
  for (const a of attempts) {
    if (a.status !== "submitted" || a.topic === "mixed") continue;
    const entry = (best[a.topic] ||= { tests: 0, best: 0 });
    entry.tests += 1;
    entry.best = Math.max(entry.best, toPercent(a.score, a.total));
  }
  return best;
}

// ---- Database reads ----

// Finished attempts (submitted or expired), newest first. Hidden fields are not needed.
function findClosedAttempts(userId) {
  return AptitudeAttempt.find({ user: userId, status: { $ne: "in-progress" } })
    .select("topic status score total timeLimitSeconds startedAt submittedAt answers.topic answers.selectedIndex answers.isCorrect")
    .sort({ submittedAt: -1 })
    .lean();
}

// Questions per topic with a difficulty breakdown: { percentages: { count: 4, easy: 1, ... } }
async function getTopicCatalog() {
  const questions = await AptitudeQuestion.find().select("topic difficulty").lean();
  const catalog = {};
  for (const q of questions) {
    const entry = (catalog[q.topic] ||= { count: 0, easy: 0, medium: 0, hard: 0 });
    entry.count += 1;
    entry[q.difficulty] += 1;
  }
  return catalog;
}

// Everything the aptitude dashboard page needs
async function getAptitudeOverview(userId) {
  await expireOverdueAttempts(userId);
  const [attempts, catalog, active] = await Promise.all([
    findClosedAttempts(userId),
    getTopicCatalog(),
    AptitudeAttempt.findOne({ user: userId, status: "in-progress" }).select("topic expiresAt").lean(),
  ]);
  const best = bestByTopic(attempts);
  const topics = APTITUDE_TOPICS.map((t) => ({
    ...t,
    ...(catalog[t.value] || { count: 0, easy: 0, medium: 0, hard: 0 }),
    tests: best[t.value] ? best[t.value].tests : 0,
    best: best[t.value] ? best[t.value].best : null,
  }));
  return {
    summary: summarize(attempts),
    topics,
    recent: attempts.slice(0, 5).map(describeAttempt),
    active: active ? { id: String(active._id), label: topicLabel(active.topic), expiresAt: active.expiresAt } : null,
  };
}

// Everything the history page needs
async function getAptitudeHistory(userId) {
  await expireOverdueAttempts(userId);
  const attempts = await findClosedAttempts(userId);
  const topics = topicAccuracy(attempts);
  return {
    summary: summarize(attempts),
    trend: scoreTrend(attempts),
    topics,
    strong: topics.filter((t) => t.verdict === "strong"),
    weak: topics.filter((t) => t.verdict === "weak"),
    attempts: attempts.map(describeAttempt),
  };
}

// Small summary for the main dashboard card
async function getAptitudeSummary(userId) {
  const attempts = await findClosedAttempts(userId);
  return summarize(attempts);
}

module.exports = {
  formatDuration,
  formatDateTime,
  describeAttempt,
  summarize,
  topicAccuracy,
  scoreTrend,
  bestByTopic,
  getTopicCatalog,
  getAptitudeOverview,
  getAptitudeHistory,
  getAptitudeSummary,
};

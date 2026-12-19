// services/aptitudeService.js
// The test engine: start, load, submit and expire attempts.
// The server is the referee: it picks the questions, hides the answers, scores and checks the time.

const crypto = require("crypto");
const mongoose = require("mongoose");
const { AptitudeQuestion, APTITUDE_TOPICS } = require("../models/AptitudeQuestion");
const { AptitudeAttempt, GRACE_SECONDS } = require("../models/AptitudeAttempt");

const QUESTION_COUNT = { topic: 4, mixed: 10 };
const SECONDS_PER_QUESTION = 60;
const TOPIC_CODES = APTITUDE_TOPICS.map((t) => t.value);

// "percentages" -> "Percentages", "mixed" -> "Mixed Test"
function topicLabel(code) {
  if (code === "mixed") return "Mixed Test";
  const topic = APTITUDE_TOPICS.find((t) => t.value === code);
  return topic ? topic.label : code;
}

// Fisher-Yates shuffle on a copy. crypto.randomInt gives unbiased random numbers.
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Copy a question into an attempt, with its options in a new random order
function buildSnapshot(question) {
  const order = shuffle([0, 1, 2, 3]); // order[k] = original option shown at position k
  return {
    question: question._id,
    topic: question.topic,
    difficulty: question.difficulty,
    questionText: question.question,
    options: order.map((i) => question.options[i]),
    correctIndex: order.indexOf(question.correctIndex),
    explanation: question.explanation,
  };
}

// Reads q0, q1, ... from the submitted form. Anything except "0" to "3" = unanswered.
function readSelections(body, count) {
  const selections = [];
  for (let i = 0; i < count; i++) {
    const raw = body[`q${i}`];
    const valid = typeof raw === "string" && /^[0-3]$/.test(raw);
    selections.push(valid ? Number(raw) : null);
  }
  return selections;
}

// Whole seconds left on the server clock (never negative)
function secondsLeft(attempt, now = new Date()) {
  return Math.max(0, Math.ceil((attempt.expiresAt.getTime() - now.getTime()) / 1000));
}

// True once the deadline AND the grace period have both passed
function isPastGrace(attempt, now = new Date()) {
  return now.getTime() > attempt.expiresAt.getTime() + GRACE_SECONDS * 1000;
}

// Lazy expiry: closes this student's abandoned tests whose time (plus grace) is over
async function expireOverdueAttempts(userId) {
  const cutoff = new Date(Date.now() - GRACE_SECONDS * 1000);
  await AptitudeAttempt.updateMany(
    { user: userId, status: "in-progress", expiresAt: { $lt: cutoff } },
    { $set: { status: "expired", score: 0, submittedAt: new Date() } }
  );
}

// The unfinished test (if any), for the "Resume" banner
async function getActiveAttempt(userId) {
  await expireOverdueAttempts(userId);
  return AptitudeAttempt.findOne({ user: userId, status: "in-progress" })
    .select("topic expiresAt")
    .lean();
}

// Creates a new attempt. Returns its id, or null if the topic is unknown or empty.
async function startAttempt(userId, topic) {
  const isMixed = topic === "mixed";
  if (!isMixed && !TOPIC_CODES.includes(topic)) return null;
  const count = isMixed ? QUESTION_COUNT.mixed : QUESTION_COUNT.topic;

  // $sample picks random questions. aggregate() ignores select:false,
  // so correctIndex is included here (server side only, never rendered).
  const match = isMixed ? {} : { topic };
  const questions = await AptitudeQuestion.aggregate([
    { $match: match },
    { $sample: { size: count } },
  ]);
  if (questions.length === 0) return null;

  // One test at a time: any unfinished test is closed as expired
  await AptitudeAttempt.updateMany(
    { user: userId, status: "in-progress" },
    { $set: { status: "expired", score: 0, submittedAt: new Date() } }
  );

  const timeLimitSeconds = questions.length * SECONDS_PER_QUESTION;
  const startedAt = new Date();
  const attempt = await AptitudeAttempt.create({
    user: userId,
    topic,
    answers: questions.map(buildSnapshot),
    total: questions.length,
    timeLimitSeconds,
    startedAt,
    expiresAt: new Date(startedAt.getTime() + timeLimitSeconds * 1000),
  });
  return attempt._id;
}

// For the test page. Default projection: correctIndex and explanation are NOT loaded.
async function getAttemptForTest(userId, attemptId) {
  if (!mongoose.isValidObjectId(attemptId)) return null;
  await expireOverdueAttempts(userId);
  return AptitudeAttempt.findOne({ _id: attemptId, user: userId }).lean();
}

// Scores a test. Returns "submitted", "expired", "already-closed" or null (not found).
async function submitAttempt(userId, attemptId, body) {
  if (!mongoose.isValidObjectId(attemptId)) return null;
  const attempt = await AptitudeAttempt.findOne({ _id: attemptId, user: userId })
    .select("+answers.correctIndex")
    .lean();
  if (!attempt) return null;
  if (attempt.status !== "in-progress") return "already-closed";

  const now = new Date();
  // status in the filter = atomic: a double click can only change it once
  const filter = { _id: attempt._id, user: userId, status: "in-progress" };

  if (isPastGrace(attempt, now)) {
    // Strict rule: late answers are not accepted
    const late = { status: "expired", score: 0, submittedAt: now };
    const result = await AptitudeAttempt.updateOne(filter, { $set: late });
    return result.modifiedCount === 1 ? "expired" : "already-closed";
  }

  const selections = readSelections(body, attempt.answers.length);
  const update = { status: "submitted", submittedAt: now, score: 0 };
  attempt.answers.forEach((answer, i) => {
    const isCorrect = selections[i] === answer.correctIndex;
    // Set only these two fields per answer, so the snapshot stays untouched
    update[`answers.${i}.selectedIndex`] = selections[i];
    update[`answers.${i}.isCorrect`] = isCorrect;
    if (isCorrect) update.score += 1;
  });

  const result = await AptitudeAttempt.updateOne(filter, { $set: update });
  return result.modifiedCount === 1 ? "submitted" : "already-closed";
}

// For the results page: closed attempts only, with the hidden fields asked for
async function getAttemptResults(userId, attemptId) {
  if (!mongoose.isValidObjectId(attemptId)) return null;
  await expireOverdueAttempts(userId); // a test that timed out while away is closed first
  return AptitudeAttempt.findOne({ _id: attemptId, user: userId, status: { $ne: "in-progress" } })
    .select("+answers.correctIndex +answers.explanation")
    .lean();
}

module.exports = {
  TOPIC_CODES,
  QUESTION_COUNT,
  SECONDS_PER_QUESTION,
  topicLabel,
  shuffle,
  buildSnapshot,
  readSelections,
  secondsLeft,
  isPastGrace,
  expireOverdueAttempts,
  getActiveAttempt,
  startAttempt,
  getAttemptForTest,
  submitAttempt,
  getAttemptResults,
};

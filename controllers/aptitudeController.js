// controllers/aptitudeController.js
// Aptitude tests: dashboard, start, take, submit, results and history.

const aptitude = require("../services/aptitudeService");
const stats = require("../services/aptitudeStatsService");

const NOTICES = {
  "start-failed": "That test could not be started. Please choose a topic from the list.",
};
const REVIEW_FILTERS = ["all", "wrong", "skipped"];

function renderNotFound(res) {
  return res.status(404).render("pages/404", { title: "Page not found" });
}

// GET /aptitude
async function showAptitudeDashboard(req, res) {
  const overview = await stats.getAptitudeOverview(req.session.userId);
  return res.render("pages/aptitude", {
    title: "Aptitude practice",
    ...overview,
    activeSecondsLeft: overview.active ? aptitude.secondsLeft(overview.active) : 0,
    mixedCount: aptitude.QUESTION_COUNT.mixed,
    topicCount: aptitude.QUESTION_COUNT.topic,
    secondsPerQuestion: aptitude.SECONDS_PER_QUESTION,
    notice: NOTICES[req.query.notice] || null,
  });
}

// POST /aptitude/start   (form field: topic = a topic code or "mixed")
async function startTest(req, res) {
  const topic = typeof req.body.topic === "string" ? req.body.topic : "";
  const attemptId = await aptitude.startAttempt(req.session.userId, topic);
  if (!attemptId) return res.redirect("/aptitude?notice=start-failed");
  return res.redirect(`/aptitude/attempts/${attemptId}`); // PRG pattern
}

// GET /aptitude/attempts/:id
async function showTest(req, res) {
  const attempt = await aptitude.getAttemptForTest(req.session.userId, req.params.id);
  if (!attempt) return renderNotFound(res);
  if (attempt.status !== "in-progress") {
    return res.redirect(`/aptitude/attempts/${attempt._id}/results`);
  }
  // Copy ONLY what the page needs. Answers are not loaded, and not passed either.
  const questions = attempt.answers.map((answer, i) => ({
    number: i + 1,
    name: `q${i}`,
    topic: aptitude.topicLabel(answer.topic),
    difficulty: answer.difficulty,
    text: answer.questionText,
    options: answer.options,
  }));
  return res.render("pages/aptitudeTest", {
    title: `${aptitude.topicLabel(attempt.topic)} test`,
    attemptId: String(attempt._id),
    label: aptitude.topicLabel(attempt.topic),
    questions,
    secondsLeft: aptitude.secondsLeft(attempt),
  });
}

// POST /aptitude/attempts/:id/submit   (form fields: q0, q1, ...)
async function submitTest(req, res) {
  const outcome = await aptitude.submitAttempt(req.session.userId, req.params.id, req.body);
  if (!outcome) return renderNotFound(res);
  // Submitted, expired or already closed: the results page explains which
  return res.redirect(`/aptitude/attempts/${req.params.id}/results`);
}

// GET /aptitude/attempts/:id/results?show=all|wrong|skipped
async function showResults(req, res) {
  const attempt = await aptitude.getAttemptResults(req.session.userId, req.params.id);
  if (!attempt) {
    // Not closed yet? Send the student back to the test instead of a 404
    const live = await aptitude.getAttemptForTest(req.session.userId, req.params.id);
    if (live && live.status === "in-progress") return res.redirect(`/aptitude/attempts/${live._id}`);
    return renderNotFound(res);
  }

  const review = attempt.answers.map((answer, i) => ({
    number: i + 1,
    topic: aptitude.topicLabel(answer.topic),
    difficulty: answer.difficulty,
    text: answer.questionText,
    options: answer.options,
    selectedIndex: answer.selectedIndex,
    correctIndex: answer.correctIndex,
    explanation: answer.explanation,
    state: answer.selectedIndex === null ? "skipped" : answer.isCorrect ? "correct" : "wrong",
  }));
  const counts = { correct: 0, wrong: 0, skipped: 0 };
  review.forEach((item) => (counts[item.state] += 1));

  const show = REVIEW_FILTERS.includes(req.query.show) ? req.query.show : "all";
  return res.render("pages/aptitudeResults", {
    title: "Test results",
    result: stats.describeAttempt(attempt),
    counts,
    show,
    review: show === "all" ? review : review.filter((item) => item.state === show),
  });
}

// Turns [{ label, percent }] into SVG points for a 600 x 220 line chart
function buildTrendChart(trend) {
  const width = 600;
  const height = 220;
  const pad = { left: 40, right: 20, top: 20, bottom: 30 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const step = trend.length > 1 ? plotW / (trend.length - 1) : 0;
  const points = trend.map((item, i) => ({
    ...item,
    number: i + 1,
    x: Math.round(pad.left + (trend.length > 1 ? i * step : plotW / 2)),
    y: Math.round(pad.top + plotH - (item.percent / 100) * plotH),
  }));
  const gridLines = [0, 25, 50, 75, 100].map((value) => ({
    value,
    y: Math.round(pad.top + plotH - (value / 100) * plotH),
  }));
  return { width, height, pad, points, gridLines, line: points.map((p) => `${p.x},${p.y}`).join(" ") };
}

// GET /aptitude/history
async function showHistory(req, res) {
  const history = await stats.getAptitudeHistory(req.session.userId);
  return res.render("pages/aptitudeHistory", {
    title: "Aptitude history",
    ...history,
    chart: buildTrendChart(history.trend),
  });
}

module.exports = {
  showAptitudeDashboard,
  startTest,
  showTest,
  submitTest,
  showResults,
  showHistory,
  buildTrendChart,
};

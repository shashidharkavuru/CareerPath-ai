// controllers/dashboardController.js
// The student's dashboard: profile, roadmap and coding progress from real data.

const { User } = require("../models/User");
const { getRoadmapSummary } = require("../services/progressService");
const { getCodingSummary } = require("../services/codingService");
const { getAptitudeSummary } = require("../services/aptitudeStatsService");
const { getTrackerSummary } = require("../services/trackerService");
const { getReadiness } = require("../services/readinessService");

const PROFILE_FIELDS = ["college", "branch", "languages", "skills", "careerGoal"];

// Counts how many optional profile fields the student has filled in.
function countFilledProfileFields(user) {
  return PROFILE_FIELDS.filter((field) => {
    const value = user[field];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  }).length;
}

// GET /dashboard  (protected by requireLogin)
async function showDashboard(req, res) {
  const user = await User.findById(req.session.userId).lean();
  if (!user) {
    return req.session.destroy(() => res.redirect("/login"));
  }

  // Both summaries only need the user, so they run at the same time
  const [roadmap, coding, aptitude, tracker] = await Promise.all([
    getRoadmapSummary(user._id, user.year),
    getCodingSummary(user._id),
    getAptitudeSummary(user._id),
    getTrackerSummary(user._id),
  ]);
  const currentYearProgress = roadmap.years.find((entry) => entry.year === user.year) || null;
  // Reuses the roadmap and coding summaries above, so they are not loaded twice
  const readiness = await getReadiness(user, { roadmap, coding });

  return res.render("pages/dashboard", {
    title: "Dashboard",
    user,
    profileFilled: countFilledProfileFields(user),
    profileTotal: PROFILE_FIELDS.length,
    roadmap,
    coding,
    aptitude,
    tracker,
    currentYearProgress,
    readiness,
  });
}

module.exports = { showDashboard };


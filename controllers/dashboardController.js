// controllers/dashboardController.js
// The student's dashboard. Day 3 adds roadmap, coding and aptitude progress.

const { User } = require("../models/User");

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

  // The account was deleted while the session still existed
  if (!user) {
    return req.session.destroy(() => res.redirect("/login"));
  }

  return res.render("pages/dashboard", {
    title: "Dashboard",
    user,
    profileFilled: countFilledProfileFields(user),
    profileTotal: PROFILE_FIELDS.length,
  });
}

module.exports = { showDashboard };
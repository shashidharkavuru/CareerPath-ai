// controllers/profileController.js
// View and update the logged-in student's profile.

const { User, BRANCHES, CAREER_GOALS } = require("../models/User");
const { validateProfile, parseList } = require("../utils/validators");

const YEAR_OPTIONS = [1, 2, 3, 4];

function renderProfilePage(res, { status = 200, errors = [], formData, successMessage = null }) {
  return res.status(status).render("pages/profile", {
    title: "My profile",
    errors,
    formData,
    successMessage,
    yearOptions: YEAR_OPTIONS,
    branches: BRANCHES,
    careerGoals: CAREER_GOALS,
  });
}

// GET /profile
async function showProfile(req, res) {
  const user = await User.findById(req.session.userId).lean();
  if (!user) {
    return req.session.destroy(() => res.redirect("/login"));
  }

  const formData = {
    name: user.name,
    email: user.email,
    year: user.year,
    college: user.college || "",
    branch: user.branch || "",
    languages: (user.languages || []).join(", "),
    skills: (user.skills || []).join(", "),
    careerGoal: user.careerGoal || "",
  };

  const successMessage = req.query.saved === "1" ? "Profile updated successfully." : null;
  return renderProfilePage(res, { formData, successMessage });
}

// POST /profile
async function updateProfile(req, res) {
  const user = await User.findById(req.session.userId);
  if (!user) {
    return req.session.destroy(() => res.redirect("/login"));
  }

  // Read ONLY the fields students may change (never copy req.body directly)
  const formData = {
    name: (req.body.name || "").trim(),
    email: user.email,
    year: Number(req.body.year),
    college: (req.body.college || "").trim(),
    branch: req.body.branch || "",
    languages: req.body.languages || "",
    skills: req.body.skills || "",
    careerGoal: req.body.careerGoal || "",
  };
  const languages = parseList(formData.languages);
  const skills = parseList(formData.skills);

  const errors = validateProfile({ ...formData, languages, skills });
  if (errors.length > 0) {
    return renderProfilePage(res, { status: 400, errors, formData });
  }

  user.name = formData.name;
  user.year = formData.year;
  user.college = formData.college || undefined;
  user.branch = formData.branch || undefined;
  user.careerGoal = formData.careerGoal || undefined;
  user.languages = languages;
  user.skills = skills;

  try {
    await user.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      const schemaErrors = Object.values(error.errors).map((err) => err.message);
      return renderProfilePage(res, { status: 400, errors: schemaErrors, formData });
    }
    throw error; // anything else goes to the error handler
  }

  // Keep the navbar greeting in sync with the new name
  req.session.userName = user.name;
  return res.redirect("/profile?saved=1");
}

module.exports = { showProfile, updateProfile };
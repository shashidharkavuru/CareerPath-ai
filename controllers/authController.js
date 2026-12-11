// controllers/authController.js
// Authentication pages and form handling.

const { User } = require("../models/User");
const { validateRegistration } = require("../utils/validators");

const YEAR_OPTIONS = [1, 2, 3, 4];

// Renders the register page. Used for the first visit and after a failed submit.
function renderRegisterPage(res, { status = 200, errors = [], formData = {} } = {}) {
  return res.status(status).render("pages/register", {
    title: "Create account",
    yearOptions: YEAR_OPTIONS,
    errors,
    formData,
  });
}

// GET /register
function showRegisterPage(req, res) {
  renderRegisterPage(res);
}

// POST /register
async function registerUser(req, res, next) {
  // 1. Read and clean the input (never trust it as-is)
  const formData = {
    name: (req.body.name || "").trim(),
    email: (req.body.email || "").trim().toLowerCase(),
    year: Number(req.body.year),
  };
  const password = req.body.password || "";
  const confirmPassword = req.body.confirmPassword || "";

  // 2. Validate on the server
  const errors = validateRegistration({ ...formData, password, confirmPassword });
  if (errors.length > 0) {
    return renderRegisterPage(res, { status: 400, errors, formData });
  }

  try {
    // 3. Hash the password, then save the user
    const passwordHash = await User.hashPassword(password);
    await User.create({ ...formData, passwordHash });

    // 4. Success: redirect (Post/Redirect/Get pattern)
    return res.redirect("/login?registered=1");
  } catch (error) {
    // Email already used (MongoDB unique index)
    if (error.code === 11000) {
      return renderRegisterPage(res, {
        status: 409,
        errors: ["An account with this email already exists. Please log in instead."],
        formData,
      });
    }

    // Mongoose schema validation (safety net)
    if (error.name === "ValidationError") {
      const schemaErrors = Object.values(error.errors).map((err) => err.message);
      return renderRegisterPage(res, { status: 400, errors: schemaErrors, formData });
    }

    // Anything else (e.g. database down): pass to Express's error handling
    return next(error);
  }
}

// GET /login
function showLoginPage(req, res) {
  const successMessage =
    req.query.registered === "1" ? "Account created successfully. Please log in." : null;

  res.render("pages/login", {
    title: "Log in",
    errors: [],
    formData: {},
    successMessage,
  });
}

module.exports = { showRegisterPage, registerUser, showLoginPage };
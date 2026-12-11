// controllers/authController.js
// Authentication pages and form handling: register, login, logout.

const { User } = require("../models/User");
const { validateRegistration } = require("../utils/validators");

const YEAR_OPTIONS = [1, 2, 3, 4];
const SESSION_COOKIE_NAME = "careerpath.sid";

// ---------- Helpers ----------

function renderRegisterPage(res, { status = 200, errors = [], formData = {} } = {}) {
  return res.status(status).render("pages/register", {
    title: "Create account",
    yearOptions: YEAR_OPTIONS,
    errors,
    formData,
  });
}

function renderLoginPage(res, { status = 200, errors = [], formData = {}, successMessage = null } = {}) {
  return res.status(status).render("pages/login", {
    title: "Log in",
    errors,
    formData,
    successMessage,
  });
}

// ---------- Register ----------

// GET /register
function showRegisterPage(req, res) {
  renderRegisterPage(res);
}

// POST /register
async function registerUser(req, res, next) {
  const formData = {
    name: (req.body.name || "").trim(),
    email: (req.body.email || "").trim().toLowerCase(),
    year: Number(req.body.year),
  };
  const password = req.body.password || "";
  const confirmPassword = req.body.confirmPassword || "";

  const errors = validateRegistration({ ...formData, password, confirmPassword });
  if (errors.length > 0) {
    return renderRegisterPage(res, { status: 400, errors, formData });
  }

  try {
    const passwordHash = await User.hashPassword(password);
    await User.create({ ...formData, passwordHash });
    return res.redirect("/login?registered=1");
  } catch (error) {
    if (error.code === 11000) {
      return renderRegisterPage(res, {
        status: 409,
        errors: ["An account with this email already exists. Please log in instead."],
        formData,
      });
    }
    if (error.name === "ValidationError") {
      const schemaErrors = Object.values(error.errors).map((err) => err.message);
      return renderRegisterPage(res, { status: 400, errors: schemaErrors, formData });
    }
    return next(error);
  }
}

// ---------- Login ----------

// GET /login
function showLoginPage(req, res) {
  let successMessage = null;
  const errors = [];

  if (req.query.registered === "1") {
    successMessage = "Account created successfully. Please log in.";
  } else if (req.query.loggedOut === "1") {
    successMessage = "You have been logged out.";
  } else if (req.query.required === "1") {
    errors.push("Please log in to view that page.");
  }

  renderLoginPage(res, { successMessage, errors });
}

// POST /login
async function loginUser(req, res, next) {
  const formData = { email: (req.body.email || "").trim().toLowerCase() };
  const password = req.body.password || "";

  if (!formData.email || !password) {
    return renderLoginPage(res, {
      status: 400,
      errors: ["Please enter your email and password."],
      formData,
    });
  }

  try {
    // passwordHash is hidden by default (select: false), so ask for it explicitly
    const user = await User.findOne({ email: formData.email }).select("+passwordHash");
    const passwordMatches = user ? await user.comparePassword(password) : false;

    if (!passwordMatches) {
      return renderLoginPage(res, {
        status: 401,
        errors: ["Incorrect email or password."],
        formData,
      });
    }

    // New session ID on login (prevents session fixation), then store who logged in
    req.session.regenerate((regenerateError) => {
      if (regenerateError) return next(regenerateError);

      req.session.userId = user._id.toString();
      req.session.userName = user.name;

      req.session.save((saveError) => {
        if (saveError) return next(saveError);
          return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    return next(error);
  }
}

// ---------- Logout ----------

// POST /logout
function logoutUser(req, res, next) {
  req.session.destroy((destroyError) => {
    if (destroyError) return next(destroyError);
    res.clearCookie(SESSION_COOKIE_NAME);
    return res.redirect("/login?loggedOut=1");
  });
}

module.exports = {
  showRegisterPage,
  registerUser,
  showLoginPage,
  loginUser,
  logoutUser,
};
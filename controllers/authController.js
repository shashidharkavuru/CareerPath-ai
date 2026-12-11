// controllers/authController.js
// Authentication pages.
// Day 1: show the forms. Day 2: handle the form submissions.

const YEAR_OPTIONS = [1, 2, 3, 4];

function showRegisterPage(req, res) {
  res.render("pages/register", {
    title: "Create account",
    yearOptions: YEAR_OPTIONS,
    errors: [],
    formData: {},
  });
}

function showLoginPage(req, res) {
  res.render("pages/login", {
    title: "Log in",
    errors: [],
    formData: {},
  });
}

module.exports = { showRegisterPage, showLoginPage };
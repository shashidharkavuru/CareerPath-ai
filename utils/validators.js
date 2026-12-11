// utils/validators.js
// Server-side validation for form input.
// Each validate function returns a list of error messages. An empty list means the input is valid.

const { BRANCHES, CAREER_GOALS } = require("../models/User");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_YEARS = [1, 2, 3, 4];
const BRANCH_VALUES = BRANCHES.map((branch) => branch.value);
const CAREER_GOAL_VALUES = CAREER_GOALS.map((goal) => goal.value);
const MAX_LIST_ITEMS = 15;
const MAX_ITEM_LENGTH = 30;

// ---------- Small shared checks ----------

function checkName(name, errors) {
  if (name.length < 2 || name.length > 50) {
    errors.push("Name must be between 2 and 50 characters.");
  }
}

function checkYear(year, errors) {
  if (!VALID_YEARS.includes(year)) {
    errors.push("Please select your current B.Tech year (1 to 4).");
  }
}

function checkList(items, label, errors) {
  if (items.length > MAX_LIST_ITEMS) {
    errors.push(`You can add at most ${MAX_LIST_ITEMS} ${label}.`);
  }
  if (items.some((item) => item.length > MAX_ITEM_LENGTH)) {
    errors.push(`Each item in ${label} must be at most ${MAX_ITEM_LENGTH} characters.`);
  }
}

// ---------- Helpers ----------

// "C++, Java, , c++ " → ["C++", "Java"]  (trimmed, no empty items, no duplicates)
function parseList(text) {
  const seen = new Set();
  return String(text)
    .split(",")
    .map((item) => item.trim())
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

// ---------- Form validators ----------

function validateRegistration({ name, email, year, password, confirmPassword }) {
  const errors = [];
  checkName(name, errors);

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.push("Please enter a valid email address.");
  }

  checkYear(year, errors);

  if (password.length < 8 || password.length > 64) {
    errors.push("Password must be between 8 and 64 characters.");
  }
  if (password !== confirmPassword) {
    errors.push("Passwords do not match.");
  }
  return errors;
}

function validateProfile({ name, year, college, branch, careerGoal, languages, skills }) {
  const errors = [];
  checkName(name, errors);
  checkYear(year, errors);

  if (college.length > 100) {
    errors.push("College name must be at most 100 characters.");
  }
  if (branch && !BRANCH_VALUES.includes(branch)) {
    errors.push("Please choose a valid branch.");
  }
  if (careerGoal && !CAREER_GOAL_VALUES.includes(careerGoal)) {
    errors.push("Please choose a valid career goal.");
  }

  checkList(languages, "programming languages", errors);
  checkList(skills, "skills", errors);
  return errors;
}

module.exports = { validateRegistration, validateProfile, parseList };
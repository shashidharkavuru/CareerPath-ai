// utils/validators.js
// Server-side validation for form input.
// Each function returns a list of error messages. An empty list means the input is valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_YEARS = [1, 2, 3, 4];

function validateRegistration({ name, email, year, password, confirmPassword }) {
  const errors = [];

  if (name.length < 2 || name.length > 50) {
    errors.push("Name must be between 2 and 50 characters.");
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.push("Please enter a valid email address.");
  }

  if (!VALID_YEARS.includes(year)) {
    errors.push("Please select your current B.Tech year (1 to 4).");
  }

  if (password.length < 8 || password.length > 64) {
    errors.push("Password must be between 8 and 64 characters.");
  }

  if (password !== confirmPassword) {
    errors.push("Passwords do not match.");
  }

  return errors;
}

module.exports = { validateRegistration };
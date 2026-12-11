// middleware/auth.js
// Route guards: who is allowed to see which pages.

// Only logged-in students may continue. Everyone else goes to the login page.
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login?required=1");
  }
  // Don't let the browser cache private pages (so "Back" after logout can't show them)
  res.set("Cache-Control", "no-store");
  return next();
}

// Logged-in students don't need the login or register pages.
function redirectIfLoggedIn(req, res, next) {
  if (req.session.userId) {
    return res.redirect("/dashboard");
  }
  return next();
}

module.exports = { requireLogin, redirectIfLoggedIn };
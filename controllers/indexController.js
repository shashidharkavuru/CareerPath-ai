// controllers/indexController.js
// Handles public pages that don't need a login.

function showLandingPage(req, res) {
  res.render("pages/landing", { title: "Home" });
}

module.exports = { showLandingPage };
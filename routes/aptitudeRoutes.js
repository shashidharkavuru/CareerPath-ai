// routes/aptitudeRoutes.js
// Aptitude test routes. Mounted at /aptitude in app.js; every route here requires login.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const {
  showAptitudeDashboard,
  startTest,
  showTest,
  submitTest,
  showResults,
  showHistory,
} = require("../controllers/aptitudeController");

const router = express.Router();

router.use(requireLogin);

router.get("/", showAptitudeDashboard);
router.get("/history", showHistory);
router.post("/start", startTest);
router.get("/attempts/:id", showTest);
router.post("/attempts/:id/submit", submitTest);
router.get("/attempts/:id/results", showResults);

module.exports = router;

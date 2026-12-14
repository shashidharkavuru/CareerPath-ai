// routes/roadmapRoutes.js
// Roadmap routes. Mounted at /roadmap in app.js; every route here requires login.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const {
  redirectToCurrentYear,
  showRoadmapYear,
  completeTask,
  uncompleteTask,
} = require("../controllers/roadmapController");

const router = express.Router();

router.use(requireLogin); // applies to every route below

router.get("/", redirectToCurrentYear);
router.get("/:year", showRoadmapYear);
router.post("/tasks/:taskId/complete", completeTask);
router.post("/tasks/:taskId/uncomplete", uncompleteTask);

module.exports = router;
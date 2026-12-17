// routes/codingRoutes.js
// Coding practice routes. Mounted at /coding in app.js; every route here requires login.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const {
  listQuestions,
  showQuestion,
  markSolved,
  markUnsolved,
} = require("../controllers/codingController");

const router = express.Router();

router.use(requireLogin);

router.get("/", listQuestions);
router.get("/:slug", showQuestion);
router.post("/:slug/solve", markSolved);
router.post("/:slug/unsolve", markUnsolved);

module.exports = router;

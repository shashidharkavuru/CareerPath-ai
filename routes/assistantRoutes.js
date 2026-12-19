// routes/assistantRoutes.js
// AI Career Assistant. Mounted at /assistant in app.js; login required.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const { showAssistant, askQuestion, usageJson, askQuestionJson } = require("../controllers/assistantController");

const router = express.Router();

router.use(requireLogin);
router.get("/", showAssistant);
router.post("/", askQuestion);
router.get("/usage.json", usageJson);       // chat widget
router.post("/ask.json", askQuestionJson);  // chat widget

module.exports = router;
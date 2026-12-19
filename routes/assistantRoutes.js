// routes/assistantRoutes.js
// AI Career Assistant. Mounted at /assistant in app.js; login required.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const { showAssistant, askQuestion } = require("../controllers/assistantController");

const router = express.Router();

router.use(requireLogin);
router.get("/", showAssistant);
router.post("/", askQuestion);

module.exports = router;

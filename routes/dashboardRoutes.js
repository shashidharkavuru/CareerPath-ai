// routes/dashboardRoutes.js
// Dashboard routes (login required).

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const { showDashboard } = require("../controllers/dashboardController");

const router = express.Router();

router.get("/dashboard", requireLogin, showDashboard);

module.exports = router;
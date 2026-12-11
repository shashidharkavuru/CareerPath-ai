// routes/profileRoutes.js
// Profile routes (login required).

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const { showProfile, updateProfile } = require("../controllers/profileController");

const router = express.Router();

router.get("/profile", requireLogin, showProfile);
router.post("/profile", requireLogin, updateProfile);

module.exports = router;
// routes/authRoutes.js
// Authentication routes: maps each URL to a controller function.

const express = require("express");
const {
  showRegisterPage,
  registerUser,
  showLoginPage,
} = require("../controllers/authController");

const router = express.Router();

router.get("/register", showRegisterPage);
router.post("/register", registerUser);
router.get("/login", showLoginPage);

module.exports = router;
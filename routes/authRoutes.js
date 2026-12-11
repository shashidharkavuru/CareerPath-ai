// routes/authRoutes.js
// Authentication routes: maps each URL to a controller function.

const express = require("express");
const { redirectIfLoggedIn } = require("../middleware/auth");
const {
  showRegisterPage,
  registerUser,
  showLoginPage,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

const router = express.Router();

router.get("/register", redirectIfLoggedIn, showRegisterPage);
router.post("/register", redirectIfLoggedIn, registerUser);
router.get("/login", redirectIfLoggedIn, showLoginPage);
router.post("/login", redirectIfLoggedIn, loginUser);
router.post("/logout", logoutUser);

module.exports = router;
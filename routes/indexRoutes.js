// routes/indexRoutes.js
// Public routes: maps each URL to a controller function.

const express = require("express");
const { showLandingPage } = require("../controllers/indexController");

const router = express.Router();

router.get("/", showLandingPage);

module.exports = router;
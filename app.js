// app.js
// Entry point of CareerPath AI: creates the Express app, configures it, and starts the server.

const path = require("path");
const express = require("express");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- View engine (EJS) ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------- Static files (CSS, browser JS, images) ----------
app.use(express.static(path.join(__dirname, "public")));

// ---------- Routes ----------
// Temporary: this moves into routes/indexRoutes.js in Task 7.
app.get("/", (req, res) => {
  res.render("pages/landing", { title: "Home" });
});

// ---------- Start server (only after the database connects) ----------
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`CareerPath AI server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
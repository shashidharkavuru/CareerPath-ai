// app.js
// Entry point of CareerPath AI: creates the Express app, configures it, and starts the server.

const path = require("path");
const express = require("express");
const connectDB = require("./config/db");
const createSessionMiddleware = require("./config/session");
const setCurrentUser = require("./middleware/setCurrentUser");
const errorHandler = require("./middleware/errorHandler");
const indexRoutes = require("./routes/indexRoutes");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const profileRoutes = require("./routes/profileRoutes");
const roadmapRoutes = require("./routes/roadmapRoutes");
const codingRoutes = require("./routes/codingRoutes");
const aptitudeRoutes = require("./routes/aptitudeRoutes");
const trackerRouter = require("./routes/trackerRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const experienceRoutes = require("./routes/experienceRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Hosting platforms put the app behind a proxy; needed for secure cookies in production.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ---------- View engine (EJS) ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------- Middleware (order matters) ----------
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(createSessionMiddleware());
app.use(setCurrentUser);

// ---------- Routes ----------
app.use("/", indexRoutes);
app.use("/", authRoutes);
app.use("/", dashboardRoutes);
app.use("/", profileRoutes);
app.use("/roadmap", roadmapRoutes);
app.use("/coding", codingRoutes);
app.use("/aptitude", aptitudeRoutes);
app.use("/projects", trackerRouter("projects"));
app.use("/internships", trackerRouter("internships"));
app.use("/assistant", assistantRoutes);
app.use("/experiences", experienceRoutes);

// ---------- 404: no route matched ----------
app.use((req, res) => {
  res.status(404).render("pages/404", { title: "Page not found" });
});

// ---------- Error handler (must be last) ----------
app.use(errorHandler);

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
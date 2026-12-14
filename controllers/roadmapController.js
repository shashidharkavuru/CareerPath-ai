// controllers/roadmapController.js
// Roadmap pages: view tasks by year and mark them complete / not complete.

const mongoose = require("mongoose");
const { User } = require("../models/User");
const { Roadmap } = require("../models/Roadmap");
const { RoadmapTask, ROADMAP_CATEGORIES } = require("../models/RoadmapTask");
const { RoadmapProgress } = require("../models/RoadmapProgress");

const VALID_YEARS = [1, 2, 3, 4];

// { "dsa": "DSA", "cs-fundamentals": "CS Fundamentals", ... }
const CATEGORY_LABELS = Object.fromEntries(
  ROADMAP_CATEGORIES.map((category) => [category.value, category.label])
);

function renderNotFound(res) {
  return res.status(404).render("pages/404", { title: "Page not found" });
}

// Returns the task with its roadmap's year, or null if the id is invalid or unknown
async function findTaskWithYear(taskId) {
  if (!mongoose.isValidObjectId(taskId)) return null;
  return RoadmapTask.findById(taskId).populate("roadmap", "year").lean();
}

// GET /roadmap  →  the student's current year
async function redirectToCurrentYear(req, res) {
  const user = await User.findById(req.session.userId).select("year").lean();
  if (!user) {
    return req.session.destroy(() => res.redirect("/login"));
  }
  return res.redirect(`/roadmap/${user.year}`);
}

// GET /roadmap/:year
async function showRoadmapYear(req, res) {
  const year = Number(req.params.year);
  if (!VALID_YEARS.includes(year)) {
    return renderNotFound(res);
  }

  // Two independent queries → run them at the same time
  const [roadmap, user] = await Promise.all([
    Roadmap.findOne({ year }).lean(),
    User.findById(req.session.userId).select("year").lean(),
  ]);
  if (!roadmap) {
    return renderNotFound(res); // roadmap not seeded yet
  }

  const tasks = await RoadmapTask.find({ roadmap: roadmap._id }).sort({ order: 1 }).lean();
  const taskIds = tasks.map((task) => task._id);

  const progress = await RoadmapProgress.find({ user: req.session.userId, task: { $in: taskIds } })
    .select("task")
    .lean();
  const completedIds = new Set(progress.map((item) => item.task.toString()));

  const taskItems = tasks.map((task) => ({
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    categoryLabel: CATEGORY_LABELS[task.category] || task.category,
    completed: completedIds.has(task._id.toString()),
  }));

  const completedCount = taskItems.filter((task) => task.completed).length;
  const percent = taskItems.length === 0 ? 0 : Math.round((completedCount / taskItems.length) * 100);

  return res.render("pages/roadmap", {
    title: `Year ${year} roadmap`,
    roadmap,
    tasks: taskItems,
    completedCount,
    percent,
    years: VALID_YEARS,
    studentYear: user ? user.year : null,
  });
}

// POST /roadmap/tasks/:taskId/complete
async function completeTask(req, res) {
  const task = await findTaskWithYear(req.params.taskId);
  if (!task) {
    return renderNotFound(res);
  }

  try {
    // Insert only if it doesn't exist yet (safe to repeat)
    await RoadmapProgress.updateOne(
      { user: req.session.userId, task: task._id },
      { $setOnInsert: { completedAt: new Date() } },
      { upsert: true }
    );
  } catch (error) {
    // Two clicks at the same moment: the unique index rejects the second insert. Already done = fine.
    if (error.code !== 11000) throw error;
  }

  return res.redirect(`/roadmap/${task.roadmap.year}#task-${task._id}`);
}

// POST /roadmap/tasks/:taskId/uncomplete
async function uncompleteTask(req, res) {
  const task = await findTaskWithYear(req.params.taskId);
  if (!task) {
    return renderNotFound(res);
  }

  await RoadmapProgress.deleteOne({ user: req.session.userId, task: task._id });
  return res.redirect(`/roadmap/${task.roadmap.year}#task-${task._id}`);
}

module.exports = { redirectToCurrentYear, showRoadmapYear, completeTask, uncompleteTask };
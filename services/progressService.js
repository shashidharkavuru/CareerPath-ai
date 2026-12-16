// services/progressService.js
// Calculates one student's roadmap progress and next steps from real database data.

const { Roadmap } = require("../models/Roadmap");
const { RoadmapTask, ROADMAP_CATEGORIES } = require("../models/RoadmapTask");
const { RoadmapProgress } = require("../models/RoadmapProgress");

const NEXT_STEPS_LIMIT = 3;
const CATEGORY_LABELS = Object.fromEntries(
  ROADMAP_CATEGORIES.map((category) => [category.value, category.label])
);

function toPercent(done, total) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

async function getRoadmapSummary(userId, studentYear) {
  const [roadmaps, tasks, progress] = await Promise.all([
    Roadmap.find().sort({ year: 1 }).lean(),
    RoadmapTask.find().sort({ order: 1 }).lean(),
    RoadmapProgress.find({ user: userId }).select("task").lean(),
  ]);
  const completedIds = new Set(progress.map((item) => item.task.toString()));

  const years = roadmaps.map((roadmap) => {
    const yearTasks = tasks.filter((task) => task.roadmap.toString() === roadmap._id.toString());
    const done = yearTasks.filter((task) => completedIds.has(task._id.toString())).length;
    return {
      year: roadmap.year,
      title: roadmap.title,
      completed: done,
      total: yearTasks.length,
      percent: toPercent(done, yearTasks.length),
      tasks: yearTasks,
    };
  });

  // Next steps: incomplete tasks from the student's year first, then later years
  const nextSteps = [];
  for (const entry of years) {
    if (entry.year < studentYear) continue;
    for (const task of entry.tasks) {
      if (nextSteps.length >= NEXT_STEPS_LIMIT) break;
      if (!completedIds.has(task._id.toString())) {
        nextSteps.push({
          id: task._id.toString(),
          title: task.title,
          year: entry.year,
          categoryLabel: CATEGORY_LABELS[task.category] || task.category,
        });
      }
    }
  }

  const total = years.reduce((sum, entry) => sum + entry.total, 0);
  const completed = years.reduce((sum, entry) => sum + entry.completed, 0);

  return {
    overall: { completed, total, percent: toPercent(completed, total) },
    years: years.map(({ tasks: _tasks, ...summary }) => summary),
    nextSteps,
  };
}

module.exports = { getRoadmapSummary };

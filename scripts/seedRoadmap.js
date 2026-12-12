// scripts/seedRoadmap.js
// Loads data/roadmapContent.js into MongoDB. Safe to run again: it updates by year/slug, never duplicates.
// Run from the project root:  node --env-file=.env scripts/seedRoadmap.js

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { Roadmap } = require("../models/Roadmap");
const { RoadmapTask } = require("../models/RoadmapTask");
const { ROADMAPS } = require("../data/roadmapContent");

// Stop early if two tasks share a slug (it would silently overwrite one of them)
function checkUniqueSlugs() {
  const seen = new Set();
  for (const roadmap of ROADMAPS) {
    for (const task of roadmap.tasks) {
      if (seen.has(task.slug)) {
        throw new Error(`Duplicate slug in roadmapContent.js: ${task.slug}`);
      }
      seen.add(task.slug);
    }
  }
  return [...seen];
}

async function seedRoadmap() {
  const allSlugs = checkUniqueSlugs();

  await connectDB();
  await Promise.all([Roadmap.init(), RoadmapTask.init()]); // make sure unique indexes exist

  for (const { tasks, ...yearFields } of ROADMAPS) {
    // Create the year if it doesn't exist, otherwise update it
    const roadmap = await Roadmap.findOneAndUpdate({ year: yearFields.year }, yearFields, {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
    });

    for (const [index, task] of tasks.entries()) {
      await RoadmapTask.findOneAndUpdate(
        { slug: task.slug },
        { ...task, roadmap: roadmap._id, order: index + 1 },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`Year ${roadmap.year}: "${roadmap.title}" (${tasks.length} tasks)`);
  }

  // Tasks in the database that are no longer in the content file (kept, so progress isn't lost)
  const extraTasks = await RoadmapTask.countDocuments({ slug: { $nin: allSlugs } });
  if (extraTasks > 0) {
    console.warn(`Note: ${extraTasks} task(s) in the database are not in roadmapContent.js.`);
  }

  console.log(`Done. Roadmaps: ${await Roadmap.countDocuments()}, tasks: ${await RoadmapTask.countDocuments()}`);
}

seedRoadmap()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
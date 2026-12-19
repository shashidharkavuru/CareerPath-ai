// scripts/seedAptitudeQuestions.js
// Loads data/aptitudeQuestions.js into MongoDB. Safe to run again: it upserts by slug,
// so _ids never change and old attempts keep their links.
// Run from the project root:  node --env-file=.env scripts/seedAptitudeQuestions.js

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { AptitudeQuestion } = require("../models/AptitudeQuestion");
const { APTITUDE_QUESTIONS } = require("../data/aptitudeQuestions");

// Stop early if two questions share a slug (one would silently overwrite the other)
function checkUniqueSlugs() {
  const seen = new Set();
  for (const question of APTITUDE_QUESTIONS) {
    if (seen.has(question.slug)) {
      throw new Error(`Duplicate slug in aptitudeQuestions.js: ${question.slug}`);
    }
    seen.add(question.slug);
  }
  return [...seen];
}

async function seedAptitudeQuestions() {
  const allSlugs = checkUniqueSlugs();

  await connectDB();
  await AptitudeQuestion.init(); // make sure the unique slug index exists

  const orderInTopic = {}; // e.g. { percentages: 4, puzzles: 2 }
  for (const question of APTITUDE_QUESTIONS) {
    orderInTopic[question.topic] = (orderInTopic[question.topic] || 0) + 1;

    // Upsert by slug: update if it exists, insert if not
    await AptitudeQuestion.findOneAndUpdate(
      { slug: question.slug },
      { ...question, order: orderInTopic[question.topic] },
      { upsert: true, runValidators: true }
    );
  }

  for (const [topic, count] of Object.entries(orderInTopic)) {
    console.log(`${topic}: ${count} question(s)`);
  }

  // In the database but no longer in the file: kept, because old attempts reference them
  const extra = await AptitudeQuestion.countDocuments({ slug: { $nin: allSlugs } });
  if (extra > 0) {
    console.warn(`Note: ${extra} question(s) in the database are not in aptitudeQuestions.js.`);
  }

  console.log(`Done. Questions in database: ${await AptitudeQuestion.countDocuments()}`);
}

seedAptitudeQuestions()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

// scripts/seedCodingQuestions.js
// Loads data/codingQuestions.js into MongoDB. Safe to run again: it upserts by slug, so student progress is kept.
// Run from the project root:  node --env-file=.env scripts/seedCodingQuestions.js

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { CodingQuestion } = require("../models/CodingQuestion");
const { CODING_QUESTIONS } = require("../data/codingQuestions");

// Stop early if two questions share a slug (one would silently overwrite the other)
function checkUniqueSlugs() {
  const seen = new Set();
  for (const question of CODING_QUESTIONS) {
    if (seen.has(question.slug)) {
      throw new Error(`Duplicate slug in codingQuestions.js: ${question.slug}`);
    }
    seen.add(question.slug);
  }
  return [...seen];
}

async function seedCodingQuestions() {
  const allSlugs = checkUniqueSlugs();

  await connectDB();
  await CodingQuestion.init(); // make sure the unique slug index exists

  const orderInTopic = {}; // e.g. { arrays: 3, strings: 2 }
  for (const question of CODING_QUESTIONS) {
    orderInTopic[question.topic] = (orderInTopic[question.topic] || 0) + 1;

    // Upsert by slug: update if it exists, insert if not. The _id never changes, so progress stays linked.
    await CodingQuestion.findOneAndUpdate(
      { slug: question.slug },
      { ...question, order: orderInTopic[question.topic] },
      { upsert: true, runValidators: true }
    );
  }

  for (const [topic, count] of Object.entries(orderInTopic)) {
    console.log(`${topic}: ${count} question(s)`);
  }

  // Questions in the database that are no longer in the content file (kept, so progress isn't lost)
  const extraQuestions = await CodingQuestion.countDocuments({ slug: { $nin: allSlugs } });
  if (extraQuestions > 0) {
    console.warn(`Note: ${extraQuestions} question(s) in the database are not in codingQuestions.js.`);
  }

  console.log(`Done. Questions in database: ${await CodingQuestion.countDocuments()}`);
}

seedCodingQuestions()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

// services/experienceService.js
// Placement Drive Experiences: students share how a real drive worked.
// Anyone logged in can READ every post. Only the author can edit or delete (queries include user).

const mongoose = require("mongoose");
const {
  PlacementExperience,
  ROUND_TYPES,
  DRIVE_TYPES,
  RESULTS,
  BACKLOG_RULES,
  MAX_ROUNDS,
} = require("../models/PlacementExperience");
const { CODING_TOPICS } = require("../models/CodingQuestion");
const { APTITUDE_TOPICS } = require("../models/AptitudeQuestion");
const { text, splitList } = require("./trackerService");
const { startOfTodayIST } = require("./assistantService");

const DAILY_POST_LIMIT = 5; // new posts per student per day (stops spam)
const LIST_LIMIT = 100;
const SEARCH_MAX_LENGTH = 50;

const ROUND_VALUES = ROUND_TYPES.map((r) => r.value);
const labelOf = (list, value) => (list.find((item) => item.value === value) || { label: value }).label;

// Where to practise for each kind of round
const PRACTICE_LINKS = {
  aptitude: { href: "/aptitude", text: "Practise aptitude tests" },
  coding: { href: "/coding", text: "Practise coding questions" },
  technical: { href: "/roadmap", text: "Review your roadmap topics" },
  "group-discussion": { href: "/assistant", text: "Ask the AI mentor how to prepare" },
  hr: { href: "/assistant", text: "Ask the AI mentor how to prepare" },
  other: null,
};

// ---- Reading the form safely (no mass assignment) ----

// "" -> undefined, otherwise a number (NaN if it is not one)
function optionalNumber(value) {
  const raw = text(value);
  return raw === "" ? undefined : Number(raw);
}

// The form has 5 fixed round slots: round1Type, round1Topics, round1Notes, ... round5Notes.
// A slot with no round type chosen is skipped, so students fill only what they need.
function readRounds(body) {
  const rounds = [];
  for (let i = 1; i <= MAX_ROUNDS; i++) {
    const type = text(body[`round${i}Type`]);
    if (!ROUND_VALUES.includes(type)) continue;
    rounds.push({
      type,
      topics: splitList(body[`round${i}Topics`], 10),
      notes: text(body[`round${i}Notes`]) || undefined,
    });
  }
  return rounds;
}

// Returns { fields, errors }. errors are problems the model can't word nicely (e.g. "abc" as a year).
function cleanExperience(body) {
  const errors = [];
  const driveYear = optionalNumber(body.driveYear);
  const minCgpa = optionalNumber(body.minCgpa);
  if (Number.isNaN(driveYear)) errors.push("Drive year must be a year such as 2026.");
  if (Number.isNaN(minCgpa)) errors.push("Minimum CGPA must be a number between 0 and 10.");

  const fields = {
    company: text(body.company),
    role: text(body.role),
    driveYear: Number.isNaN(driveYear) ? undefined : driveYear,
    driveType: text(body.driveType) || "campus",
    eligibility: {
      minCgpa: Number.isNaN(minCgpa) ? undefined : minCgpa,
      backlogsAllowed: text(body.backlogsAllowed) || "not-mentioned",
    },
    rounds: readRounds(body),
    result: text(body.result) || "prefer-not-to-say",
    tips: text(body.tips) || undefined,
    anonymous: body.showName !== "on", // name is shown ONLY if the author ticks the box
  };
  return { fields, errors };
}

function validationMessages(error) {
  if (error instanceof mongoose.Error.ValidationError) {
    return Object.values(error.errors).map((e) => e.message);
  }
  throw error;
}

// ---- Turning a saved post into what the pages show ----

// "Arrays" -> link to that coding topic; "Time and Work" -> aptitude page. Otherwise plain text.
function topicLink(topic) {
  const key = topic.toLowerCase();
  const coding = CODING_TOPICS.find((t) => t.label.toLowerCase() === key || t.value === key);
  if (coding) return { text: topic, href: `/coding?topic=${coding.value}` };
  const aptitude = APTITUDE_TOPICS.find((t) => t.label.toLowerCase() === key || t.value === key);
  if (aptitude) return { text: topic, href: "/aptitude" };
  return { text: topic, href: null };
}

function describe(doc, viewerId) {
  const author = doc.user && typeof doc.user === "object" ? doc.user : null;
  return {
    ...doc,
    id: String(doc._id),
    isOwner: Boolean(author && String(author._id) === String(viewerId)),
    // Only name and year are ever loaded for the author: never email
    authorLabel: doc.anonymous || !author ? "Anonymous student" : `${author.name}, Year ${author.year} student`,
    driveTypeLabel: labelOf(DRIVE_TYPES, doc.driveType),
    resultLabel: labelOf(RESULTS, doc.result),
    backlogLabel: labelOf(BACKLOG_RULES, doc.eligibility ? doc.eligibility.backlogsAllowed : "not-mentioned"),
    rounds: (doc.rounds || []).map((round, i) => ({
      ...round,
      number: i + 1,
      label: labelOf(ROUND_TYPES, round.type),
      topicLinks: (round.topics || []).map(topicLink),
      practice: PRACTICE_LINKS[round.type] || null,
    })),
  };
}

// Saved post -> values for the edit form (same field names as the form)
function toForm(doc) {
  const values = {
    company: doc.company,
    role: doc.role,
    driveYear: doc.driveYear,
    driveType: doc.driveType,
    minCgpa: doc.eligibility && doc.eligibility.minCgpa !== undefined ? doc.eligibility.minCgpa : "",
    backlogsAllowed: doc.eligibility ? doc.eligibility.backlogsAllowed : "not-mentioned",
    result: doc.result,
    tips: doc.tips || "",
    showName: doc.anonymous ? "" : "on",
  };
  (doc.rounds || []).forEach((round, i) => {
    values[`round${i + 1}Type`] = round.type;
    values[`round${i + 1}Topics`] = (round.topics || []).join(", ");
    values[`round${i + 1}Notes`] = round.notes || "";
  });
  return values;
}

// ---- Database ----

// Search text -> a safe, case-insensitive "contains" regex. Special characters are escaped.
function searchPattern(raw) {
  const q = text(raw).slice(0, SEARCH_MAX_LENGTH);
  if (!q) return null;
  return new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

async function listExperiences(viewerId, { q, year, type, mine } = {}) {
  const filter = {};
  const pattern = searchPattern(q);
  if (pattern) filter.company = pattern;
  if (Number.isInteger(year)) filter.driveYear = year;
  if (type) filter.driveType = type; // allow-listed by the controller
  if (mine) filter.user = viewerId;

  const docs = await PlacementExperience.find(filter)
    .populate("user", "name year")
    .sort({ driveYear: -1, createdAt: -1 })
    .limit(LIST_LIMIT)
    .lean();
  return docs.map((doc) => describe(doc, viewerId));
}

// Years that have at least one post, newest first (for the year filter)
async function listYears() {
  const years = await PlacementExperience.distinct("driveYear");
  return years.sort((a, b) => b - a);
}

async function getExperience(viewerId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await PlacementExperience.findById(id).populate("user", "name year").lean();
  return doc ? describe(doc, viewerId) : null;
}

// For the edit form: only the author's own post
function findOwnExperience(userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return PlacementExperience.findOne({ _id: id, user: userId }).lean();
}

async function postsToday(userId) {
  return PlacementExperience.countDocuments({ user: userId, createdAt: { $gte: startOfTodayIST() } });
}

// Returns { doc } or { errors }
async function createExperience(userId, body) {
  const { fields, errors } = cleanExperience(body);
  if ((await postsToday(userId)) >= DAILY_POST_LIMIT) {
    return { errors: [`You can share at most ${DAILY_POST_LIMIT} experiences per day. Please try again tomorrow.`] };
  }
  const doc = new PlacementExperience({ ...fields, user: userId });
  try {
    await doc.validate();
  } catch (error) {
    errors.push(...validationMessages(error));
  }
  if (errors.length > 0) return { errors };
  await doc.save();
  return { doc };
}

// Returns { doc }, { errors }, or null if the post is not found or not yours
async function updateExperience(userId, id, body) {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await PlacementExperience.findOne({ _id: id, user: userId });
  if (!doc) return null;

  const { fields, errors } = cleanExperience(body);
  doc.set(fields); // only the cleaned fields; user and _id can't change
  try {
    await doc.validate();
  } catch (error) {
    errors.push(...validationMessages(error));
  }
  if (errors.length > 0) return { errors };
  await doc.save();
  return { doc };
}

async function deleteExperience(userId, id) {
  if (!mongoose.isValidObjectId(id)) return false;
  const result = await PlacementExperience.deleteOne({ _id: id, user: userId });
  return result.deletedCount === 1;
}

module.exports = {
  DAILY_POST_LIMIT,
  PRACTICE_LINKS,
  readRounds,
  cleanExperience,
  topicLink,
  describe,
  toForm,
  searchPattern,
  listExperiences,
  listYears,
  getExperience,
  findOwnExperience,
  createExperience,
  updateExperience,
  deleteExperience,
};

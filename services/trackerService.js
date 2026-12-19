// services/trackerService.js
// My Projects + Internship Tracker: create, read, update, delete.
// EVERY query includes { user: userId }, so a student can only touch their own documents.

const mongoose = require("mongoose");
const { Project } = require("../models/Project");
const { InternshipApplication } = require("../models/InternshipApplication");

const ACTIVE_STAGES = ["applied", "online-test", "interview"];

// ---- Reading form fields safely ----

// A form value as a trimmed string ("" if missing or not a string, e.g. an array)
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// "Node, express , node" -> ["Node", "express"] (trimmed, case-insensitive duplicates removed)
function splitList(value, max = 10) {
  const seen = new Set();
  const items = [];
  for (const raw of text(value).split(",")) {
    const item = raw.trim();
    const key = item.toLowerCase();
    if (item && !seen.has(key)) {
      seen.add(key);
      items.push(item);
    }
  }
  return items.slice(0, max + 1); // keep one extra so the model can report "too many"
}

// "2026-12-19" from <input type="date"> -> Date at midnight UTC. Anything else -> null.
function parseDate(value) {
  const raw = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw ? null : date;
}

// Date -> "2026-12-19", the format <input type="date"> needs to show a saved value
function toDateInput(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : "";
}

// Splits cleaned fields into $set (has a value) and $unset (left empty), so clearing a field works
function buildUpdate(fields) {
  const $set = {};
  const $unset = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === "" || value === null || value === undefined) $unset[key] = "";
    else $set[key] = value;
  }
  return Object.keys($unset).length ? { $set, $unset } : { $set };
}

// Mongoose ValidationError -> ["Title is required", ...]; anything else is a real error
function validationMessages(error) {
  if (error instanceof mongoose.Error.ValidationError) {
    return Object.values(error.errors).map((e) => e.message);
  }
  throw error;
}

// Copies ONLY the allowed fields (no mass assignment)
function cleanProject(body) {
  return {
    title: text(body.title),
    description: text(body.description),
    techStack: splitList(body.techStack),
    status: text(body.status) || "idea",
    githubUrl: text(body.githubUrl),
    liveUrl: text(body.liveUrl),
  };
}

function cleanApplication(body) {
  return {
    company: text(body.company),
    role: text(body.role),
    source: text(body.source) || "other",
    status: text(body.status) || "wishlist",
    appliedOn: parseDate(body.appliedOn),
    deadline: parseDate(body.deadline),
    link: text(body.link),
    notes: text(body.notes),
  };
}

// ---- Generic owned-document helpers (used by both features) ----

function findOwned(Model, userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Model.findOne({ _id: id, user: userId }).lean();
}

// Drops empty values, so optional fields are simply left out
function compact(fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== "" && v !== null));
}

// Returns { doc } on success, { errors } if the form was invalid, or null if not found
async function createOwned(Model, userId, fields) {
  try {
    const doc = await Model.create({ ...compact(fields), user: userId });
    return { doc };
  } catch (error) {
    return { errors: validationMessages(error) };
  }
}

async function updateOwned(Model, userId, id, fields) {
  if (!mongoose.isValidObjectId(id)) return null;
  try {
    // Check the whole edited document with the model's rules (catches a cleared required field)
    await new Model({ ...compact(fields), user: userId }).validate();
    const doc = await Model.findOneAndUpdate({ _id: id, user: userId }, buildUpdate(fields), {
      returnDocument: "after",
      runValidators: true,
    }).lean();
    return doc ? { doc } : null;
  } catch (error) {
    return { errors: validationMessages(error) };
  }
}

// true if a document was deleted (false: not found or not yours)
async function deleteOwned(Model, userId, id) {
  if (!mongoose.isValidObjectId(id)) return false;
  const result = await Model.deleteOne({ _id: id, user: userId });
  return result.deletedCount === 1;
}

// ---- Projects ----

function listProjects(userId, status) {
  const filter = { user: userId };
  if (status) filter.status = status; // the controller allow-lists status first
  return Project.find(filter).sort({ updatedAt: -1 }).lean();
}

// completedAt: keep the first completion date; clear it if the project is reopened
async function withCompletedAt(userId, id, fields) {
  if (fields.status !== "completed") return { ...fields, completedAt: null };
  const existing = id ? await findOwned(Project, userId, id) : null;
  return { ...fields, completedAt: (existing && existing.completedAt) || new Date() };
}

async function createProject(userId, body) {
  return createOwned(Project, userId, await withCompletedAt(userId, null, cleanProject(body)));
}

async function updateProject(userId, id, body) {
  return updateOwned(Project, userId, id, await withCompletedAt(userId, id, cleanProject(body)));
}

// ---- Internship applications ----

function listApplications(userId, status) {
  const filter = { user: userId };
  if (status) filter.status = status;
  return InternshipApplication.find(filter).sort({ updatedAt: -1 }).lean();
}

function createApplication(userId, body) {
  return createOwned(InternshipApplication, userId, cleanApplication(body));
}

function updateApplication(userId, id, body) {
  return updateOwned(InternshipApplication, userId, id, cleanApplication(body));
}

// ---- Dashboard numbers (small per-student lists, so counting in JS is fine) ----

async function getTrackerSummary(userId) {
  const [projects, applications] = await Promise.all([
    Project.find({ user: userId }).select("status").lean(),
    InternshipApplication.find({ user: userId }).select("status").lean(),
  ]);
  const count = (list, statuses) => list.filter((d) => statuses.includes(d.status)).length;
  return {
    projects: projects.length,
    projectsCompleted: count(projects, ["completed"]),
    applications: applications.length,
    activeApplications: count(applications, ACTIVE_STAGES),
    interviews: count(applications, ["interview"]),
    offers: count(applications, ["offer"]),
  };
}

module.exports = {
  ACTIVE_STAGES,
  text,
  splitList,
  parseDate,
  toDateInput,
  buildUpdate,
  findOwned,
  deleteOwned,
  listProjects,
  createProject,
  updateProject,
  listApplications,
  createApplication,
  updateApplication,
  getTrackerSummary,
};

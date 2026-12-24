// controllers/experienceController.js
// Placement Drive Experiences: list, read, share, edit and delete.

const experiences = require("../services/experienceService");
const {
  DRIVE_TYPES,
  ROUND_TYPES,
  RESULTS,
  BACKLOG_RULES,
  FIRST_DRIVE_YEAR,
  MAX_ROUNDS,
} = require("../models/PlacementExperience");

const NOTICES = {
  created: "Thank you! Your experience is now visible to other students.",
  updated: "Changes saved.",
  deleted: "Deleted.",
};
const DRIVE_TYPE_VALUES = DRIVE_TYPES.map((t) => t.value);

function renderNotFound(res) {
  return res.status(404).render("pages/404", { title: "Page not found" });
}

// Shared by "new" and "edit" pages, and by failed saves (status 400)
function renderForm(res, { values, errors = [], id = null, status = 200 }) {
  return res.status(status).render("pages/experienceForm", {
    title: id ? "Edit experience" : "Share a drive experience",
    values,
    errors,
    id,
    driveTypes: DRIVE_TYPES,
    roundTypes: ROUND_TYPES,
    results: RESULTS,
    backlogRules: BACKLOG_RULES,
    firstYear: FIRST_DRIVE_YEAR,
    thisYear: new Date().getFullYear(),
    maxRounds: MAX_ROUNDS,
  });
}

// GET /experiences?q=hcl&year=2026&type=campus&mine=1
async function list(req, res) {
  // Allow-list every filter: anything unexpected means "no filter"
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 50) : "";
  const year = /^\d{4}$/.test(req.query.year || "") ? Number(req.query.year) : null;
  const type = DRIVE_TYPE_VALUES.includes(req.query.type) ? req.query.type : "";
  const mine = req.query.mine === "1";

  const [items, years] = await Promise.all([
    experiences.listExperiences(req.session.userId, { q, year, type, mine }),
    experiences.listYears(),
  ]);
  return res.render("pages/experiences", {
    title: "Placement drive experiences",
    items,
    years,
    driveTypes: DRIVE_TYPES,
    filters: { q, year, type, mine },
    hasFilters: Boolean(q || year || type || mine),
    notice: NOTICES[req.query.notice] || null,
  });
}

// GET /experiences/:id
async function show(req, res) {
  const experience = await experiences.getExperience(req.session.userId, req.params.id);
  if (!experience) return renderNotFound(res);
  return res.render("pages/experienceDetail", {
    title: `${experience.company} experience`,
    experience,
    notice: NOTICES[req.query.notice] || null,
  });
}

// GET /experiences/new
function newForm(req, res) {
  return renderForm(res, { values: { driveYear: new Date().getFullYear() } });
}

// POST /experiences
async function create(req, res) {
  const result = await experiences.createExperience(req.session.userId, req.body);
  if (result.errors) return renderForm(res, { values: req.body, errors: result.errors, status: 400 });
  return res.redirect(`/experiences/${result.doc._id}?notice=created`); // PRG pattern
}

// GET /experiences/:id/edit   (author only)
async function editForm(req, res) {
  const doc = await experiences.findOwnExperience(req.session.userId, req.params.id);
  if (!doc) return renderNotFound(res);
  return renderForm(res, { values: experiences.toForm(doc), id: String(doc._id) });
}

// POST /experiences/:id   (author only)
async function update(req, res) {
  const result = await experiences.updateExperience(req.session.userId, req.params.id, req.body);
  if (!result) return renderNotFound(res);
  if (result.errors) {
    return renderForm(res, { values: req.body, errors: result.errors, id: req.params.id, status: 400 });
  }
  return res.redirect(`/experiences/${req.params.id}?notice=updated`);
}

// POST /experiences/:id/delete   (author only)
async function remove(req, res) {
  const deleted = await experiences.deleteExperience(req.session.userId, req.params.id);
  if (!deleted) return renderNotFound(res);
  return res.redirect("/experiences?notice=deleted");
}

module.exports = { list, show, newForm, create, editForm, update, remove };

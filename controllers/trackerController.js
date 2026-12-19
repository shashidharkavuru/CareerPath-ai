// controllers/trackerController.js
// My Projects + Internship Tracker. Both features share the same six handlers;
// a settings object per feature says which model, views and labels to use.

const tracker = require("../services/trackerService");
const { Project, PROJECT_STATUSES } = require("../models/Project");
const {
  InternshipApplication,
  APPLICATION_STATUSES,
  APPLICATION_SOURCES,
} = require("../models/InternshipApplication");

const NOTICES = {
  created: "Saved.",
  updated: "Changes saved.",
  deleted: "Deleted.",
};

// "2026-12-19" style dates are shown as "19 Dec 2026"
function formatDay(date) {
  if (!date) return null;
  return new Date(date).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
}

// Whole days from today (in India) until a date-only value. Negative = in the past.
function daysUntil(date, now = new Date()) {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // "2026-12-19"
  return Math.round((new Date(date).getTime() - Date.parse(`${today}T00:00:00Z`)) / 86400000);
}

// Adds display-only fields to an application row
function describeApplication(app, now) {
  const closed = ["offer", "rejected"].includes(app.status);
  const left = app.deadline ? daysUntil(app.deadline, now) : null;
  return {
    ...app,
    appliedOnText: formatDay(app.appliedOn),
    deadlineText: formatDay(app.deadline),
    deadlineSoon: !closed && left !== null && left >= 0 && left <= 7,
    deadlinePassed: !closed && left !== null && left < 0,
    daysLeft: left,
  };
}

const FEATURES = {
  projects: {
    base: "/projects",
    Model: Project,
    statuses: PROJECT_STATUSES,
    listView: "pages/projects",
    formView: "pages/projectForm",
    title: "My projects",
    noun: "project",
    list: tracker.listProjects,
    create: tracker.createProject,
    update: tracker.updateProject,
    describe: (doc) => ({ ...doc, completedText: formatDay(doc.completedAt) }),
    // Saved document -> form field values
    toForm: (doc) => ({ ...doc, techStack: (doc.techStack || []).join(", ") }),
    extras: {},
  },
  internships: {
    base: "/internships",
    Model: InternshipApplication,
    statuses: APPLICATION_STATUSES,
    listView: "pages/internships",
    formView: "pages/internshipForm",
    title: "Internship tracker",
    noun: "application",
    list: tracker.listApplications,
    create: tracker.createApplication,
    update: tracker.updateApplication,
    describe: describeApplication,
    toForm: (doc) => ({
      ...doc,
      appliedOn: tracker.toDateInput(doc.appliedOn),
      deadline: tracker.toDateInput(doc.deadline),
    }),
    extras: { sources: APPLICATION_SOURCES },
  },
};

function renderNotFound(res) {
  return res.status(404).render("pages/404", { title: "Page not found" });
}

// Builds the six route handlers for one feature
function makeHandlers(feature) {
  const f = FEATURES[feature];
  const statusValues = f.statuses.map((s) => s.value);

  // Shared by "new" and "edit" pages, and by failed saves (status 400)
  function renderForm(res, { values, errors = [], id = null, status = 200 }) {
    return res.status(status).render(f.formView, {
      title: `${id ? "Edit" : "New"} ${f.noun}`,
      base: f.base,
      statuses: f.statuses,
      ...f.extras,
      values,
      errors,
      id,
    });
  }

  // GET /projects?status=building
  async function list(req, res) {
    const all = await f.list(req.session.userId);
    const status = statusValues.includes(req.query.status) ? req.query.status : "all";
    const counts = Object.fromEntries(f.statuses.map((s) => [s.value, 0]));
    all.forEach((doc) => (counts[doc.status] += 1));
    const now = new Date();
    return res.render(f.listView, {
      title: f.title,
      base: f.base,
      statuses: f.statuses,
      ...f.extras,
      status,
      counts,
      total: all.length,
      items: all.filter((doc) => status === "all" || doc.status === status).map((doc) => f.describe(doc, now)),
      notice: NOTICES[req.query.notice] || null,
    });
  }

  // GET /projects/new
  function newForm(req, res) {
    return renderForm(res, { values: {} });
  }

  // POST /projects
  async function create(req, res) {
    const result = await f.create(req.session.userId, req.body);
    if (result.errors) return renderForm(res, { values: req.body, errors: result.errors, status: 400 });
    return res.redirect(`${f.base}?notice=created`); // PRG pattern
  }

  // GET /projects/:id/edit
  async function editForm(req, res) {
    const doc = await tracker.findOwned(f.Model, req.session.userId, req.params.id);
    if (!doc) return renderNotFound(res);
    return renderForm(res, { values: f.toForm(doc), id: String(doc._id) });
  }

  // POST /projects/:id
  async function update(req, res) {
    const result = await f.update(req.session.userId, req.params.id, req.body);
    if (!result) return renderNotFound(res);
    if (result.errors) {
      return renderForm(res, { values: req.body, errors: result.errors, id: req.params.id, status: 400 });
    }
    return res.redirect(`${f.base}?notice=updated`);
  }

  // POST /projects/:id/delete
  async function remove(req, res) {
    const deleted = await tracker.deleteOwned(f.Model, req.session.userId, req.params.id);
    if (!deleted) return renderNotFound(res);
    return res.redirect(`${f.base}?notice=deleted`);
  }

  return { list, newForm, create, editForm, update, remove };
}

module.exports = {
  projects: makeHandlers("projects"),
  internships: makeHandlers("internships"),
  daysUntil,
  formatDay,
};

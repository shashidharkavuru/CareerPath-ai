// routes/trackerRoutes.js
// Builds a router for one tracker feature. app.js mounts it twice:
//   app.use("/projects", trackerRouter("projects"))
//   app.use("/internships", trackerRouter("internships"))

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const controllers = require("../controllers/trackerController");

function trackerRouter(feature) {
  const c = controllers[feature];
  const router = express.Router();

  router.use(requireLogin);

  router.get("/", c.list);
  router.get("/new", c.newForm); // fixed path BEFORE "/:id/..." paths
  router.post("/", c.create);
  router.get("/:id/edit", c.editForm);
  router.post("/:id", c.update);
  router.post("/:id/delete", c.remove);

  return router;
}

module.exports = trackerRouter;

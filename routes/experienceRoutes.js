// routes/experienceRoutes.js
// Placement Drive Experiences. Mounted at /experiences in app.js; login required.

const express = require("express");
const { requireLogin } = require("../middleware/auth");
const c = require("../controllers/experienceController");

const router = express.Router();

router.use(requireLogin);

router.get("/", c.list);
router.get("/new", c.newForm); // fixed path BEFORE "/:id"
router.post("/", c.create);
router.get("/:id", c.show);
router.get("/:id/edit", c.editForm);
router.post("/:id", c.update);
router.post("/:id/delete", c.remove);

module.exports = router;

const moduleService = require("./modules.service");

/* =========================
   CREATE
========================= */
exports.createModule = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const module = await moduleService.createModule(req.body);

    res.status(201).json({
      success: true,
      message: "Module created",
      module_id: module.module_id,
    });

  } catch (err) {
    console.error("Create Module Error:", err);

    if (err.message === "Course and module name required" || err.message === "Invalid course") {
      return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Create failed" });
  }
};

/* =========================
   GET BY COURSE
========================= */
exports.getModulesByCourse = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const data = await moduleService.getModulesByCourse(req.params.course_id);

    res.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error("Get Modules Error:", err);
    res.status(500).json({ success: false, message: "Fetch failed" });
  }
};

/* =========================
   UPDATE
========================= */
exports.updateModule = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const updated = await moduleService.updateModule(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    res.json({ success: true, message: "Updated" });

  } catch (err) {
    console.error("Update Module Error:", err);
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

/* =========================
   DELETE
========================= */
exports.deleteModule = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const deleted = await moduleService.deleteModule(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    res.json({
      success: true,
      message: "Deleted and reindexed",
    });

  } catch (err) {
    console.error("Delete Module Error:", err);
    res.status(500).json({ success: false, message: "Delete failed" });
  }
};
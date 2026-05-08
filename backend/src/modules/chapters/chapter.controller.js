const chapterService = require("./chapter.service");

/* ========================= */
exports.createChapter = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const chapter = await chapterService.createChapter(req.body);

    res.status(201).json({
      success: true,
      message: "Chapter created",
      chapter_id: chapter.chapter_id,
    });

  } catch (err) {
    console.error("Create Chapter Error:", err);

    if (err.message === "Module and chapter name required" || err.message === "Invalid module") {
      return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Create failed" });
  }
};

/* ========================= */
exports.getChaptersByModule = async (req, res) => {
  try {
    const data = await chapterService.getChaptersByModule(req.params.module_id);

    res.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error("Fetch Chapters Error:", err);
    res.status(500).json({ success: false, message: "Fetch failed" });
  }
};

/* ========================= */
exports.getChapterById = async (req, res) => {
  try {
    const data = await chapterService.getChapterById(req.params.id);

    if (!data) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    res.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error("Get Chapter Error:", err);
    res.status(500).json({ success: false, message: "Fetch failed" });
  }
};

/* ========================= */
exports.updateChapter = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const updated = await chapterService.updateChapter(id, req.body);

    if (!updated) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    res.json({ success: true, message: "Updated" });

  } catch (err) {
    console.error("Update Chapter Error:", err);
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

/* ========================= */
exports.deleteChapter = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    const deleted = await chapterService.deleteChapter(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Not found" });
    }

    res.json({
      success: true,
      message: "Deleted and reindexed",
    });

  } catch (err) {
    console.error("Delete Chapter Error:", err);
    res.status(500).json({ success: false, message: "Delete failed" });
  }
};
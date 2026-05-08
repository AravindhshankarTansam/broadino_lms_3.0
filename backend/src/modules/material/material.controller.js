const materialService = require("./material.service");

/* CREATE */
exports.createMaterial = async (req, res) => {
  try {
    const materials = await materialService.createMaterial(
      req.body,
      req.files //  PASS ARRAY
    );

    res.status(201).json({
      success: true,
      materials,
    });

  } catch (err) {
    console.error(err);

    if (err.message.includes("PPT/DOC")) {
      return res.status(400).json({ message: err.message });
    }

    res.status(500).json({ message: err.message });
  }
};

/* UPDATE */
exports.updateMaterial = async (req, res) => {
  try {
    const material = await materialService.updateMaterial(
      req.params.id,
      req.body,
      req.files
    );

    res.json({
      success: true,
      material_id: material.material_id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

/* GET */
exports.getMaterialsByChapter = async (req, res) => {
  try {
    const data = await materialService.getMaterialsByChapter(
      req.params.chapter_id,
      req.session.user,           
      req.sessionID,            
      req.headers["user-agent"]   
    );

    res.json({ success: true, data });

  } catch (err) {
    console.error("GET MATERIAL ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
/* DELETE */
exports.deleteMaterial = async (req, res) => {
  const deleted = await materialService.deleteMaterial(req.params.id);

  if (!deleted) {
    return res.status(404).json({ message: "Not found" });
  }

  res.json({
    success: true,
    message: "Deleted",
  });
};
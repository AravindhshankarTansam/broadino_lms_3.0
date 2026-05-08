const categoryService = require("./category.service");

/* =========================
   GET ALL
========================= */
exports.getCategories = async (req, res) => {
  try {
    const data = await categoryService.getAllCategories();

    res.json(
      data.map((c) => ({
        category_id: c.category_id,
        category_name: c.category_name,
      }))
    );

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

/* =========================
   CREATE
========================= */
exports.addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name required" });
    }

    const category = await categoryService.createCategory(name);

    res.json({
      message: "Created",
      category,
    });

  } catch (err) {
    console.error(err);

    if (err.message === "Category already exists") {
      return res.status(400).json({ message: err.message });
    }

    res.status(500).json({ message: "Create failed" });
  }
};

/* =========================
   UPDATE
========================= */
exports.updateCategory = async (req, res) => {
  try {
    const { category_id } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name required" });
    }

    const updated = await categoryService.updateCategoryById(
      parseInt(category_id),
      name
    );

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ message: "Updated" });

  } catch (err) {
    console.error(err);

    if (err.message === "Category already exists") {
      return res.status(400).json({ message: err.message });
    }

    res.status(500).json({ message: "Update failed" });
  }
};

/* =========================
   DELETE
========================= */
exports.deleteCategory = async (req, res) => {
  try {
    const { category_id } = req.params;

    const deleted = await categoryService.deleteCategoryById(
      parseInt(category_id)
    );

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ message: "Deleted" });

  } catch (err) {
    console.error(err);

    if (err.message === "Category is in use") {
      return res.status(400).json({ message: err.message });
    }

    res.status(500).json({ message: "Delete failed" });
  }
};
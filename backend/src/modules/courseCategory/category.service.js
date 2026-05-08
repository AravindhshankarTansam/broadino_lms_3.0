const { AppDataSource } = require("../../config/db");

const CategoryRepo = AppDataSource.getRepository("Category");
const CourseRepo = AppDataSource.getRepository("Course");

/* =========================
   GET ALL
========================= */
exports.getAllCategories = async () => {
  return await CategoryRepo.find({
    order: { category_id: "DESC" },
  });
};

/* =========================
   CREATE
========================= */
exports.createCategory = async (name) => {
  const cleanName = name.trim().toLowerCase();

  const existing = await CategoryRepo.findOne({
    where: { category_name: cleanName },
  });

  if (existing) {
    throw new Error("Category already exists");
  }

  const category = CategoryRepo.create({
    category_name: cleanName,
  });

  return await CategoryRepo.save(category);
};

/* =========================
   UPDATE
========================= */
exports.updateCategoryById = async (id, name) => {
  const cleanName = name.trim().toLowerCase();

  const category = await CategoryRepo.findOne({
    where: { category_id: id },
  });

  if (!category) return null;

  // check duplicate
  const existing = await CategoryRepo.findOne({
    where: { category_name: cleanName },
  });

  if (existing && existing.category_id !== id) {
    throw new Error("Category already exists");
  }

  category.category_name = cleanName;

  return await CategoryRepo.save(category);
};

/* =========================
   DELETE
========================= */
exports.deleteCategoryById = async (id) => {
  const category = await CategoryRepo.findOne({
    where: { category_id: id },
  });

  if (!category) return null;

  //  prevent deleting if used
  const linkedCourse = await CourseRepo.findOne({
    where: { category_id: id },
  });

  if (linkedCourse) {
    throw new Error("Category is in use");
  }

  await CategoryRepo.remove(category);
  return true;
};
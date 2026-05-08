const { AppDataSource } = require("../../config/db");

const ModuleRepo = AppDataSource.getRepository("Module");
const CourseRepo = AppDataSource.getRepository("Course");

/* =========================
   CREATE
========================= */
exports.createModule = async (data) => {
  const { course_id, module_name, order_index } = data;

  if (!course_id || !module_name?.trim()) {
    throw new Error("Course and module name required");
  }

  // validate course
  const course = await CourseRepo.findOne({
    where: { course_id: parseInt(course_id) },
  });

  if (!course) throw new Error("Invalid course");

  const module = ModuleRepo.create({
    course_id,
    module_name: module_name.trim(),
    order_index: order_index || 0,
  });

  return await ModuleRepo.save(module);
};

/* =========================
   GET BY COURSE
========================= */
exports.getModulesByCourse = async (course_id) => {
  return await ModuleRepo.find({
    where: { course_id: parseInt(course_id) },
    order: { order_index: "ASC" },
  });
};

/* =========================
   UPDATE
========================= */
exports.updateModule = async (id, data) => {
  const module = await ModuleRepo.findOne({
    where: { module_id: parseInt(id) },
  });

  if (!module) return null;

  const { module_name, order_index } = data;

  if (module_name) module.module_name = module_name.trim();
  if (order_index !== undefined) module.order_index = order_index;

  await ModuleRepo.save(module);
  return module;
};

/* =========================
   DELETE + REINDEX
========================= */
exports.deleteModule = async (id) => {
  const module = await ModuleRepo.findOne({
    where: { module_id: parseInt(id) },
  });

  if (!module) return null;

  const courseId = module.course_id;

  await ModuleRepo.remove(module);

  //  reindex
  const remaining = await ModuleRepo.find({
    where: { course_id: courseId },
    order: { order_index: "ASC" },
  });

  for (let i = 0; i < remaining.length; i++) {
    remaining[i].order_index = i + 1;
    await ModuleRepo.save(remaining[i]);
  }

  return true;
};
const { AppDataSource } = require("../../config/db");

const ChapterRepo = AppDataSource.getRepository("Chapter");
const ModuleRepo = AppDataSource.getRepository("Module");
const quizRepo = AppDataSource.getRepository("Quiz");

/* =========================
   CREATE
========================= */
exports.createChapter = async (data) => {
  const { module_id, chapter_name } = data;

  if (!module_id || !chapter_name?.trim()) {
    throw new Error("Module and chapter name required");
  }

  // validate module
  const module = await ModuleRepo.findOne({
    where: { module_id: parseInt(module_id) },
  });

  if (!module) throw new Error("Invalid module");

  //  auto order_index
  const lastChapter = await ChapterRepo.find({
    where: { module_id },
    order: { order_index: "DESC" },
    take: 1,
  });

  const nextIndex = lastChapter.length > 0 ? lastChapter[0].order_index + 1 : 1;

  const chapter = ChapterRepo.create({
    module_id,
    chapter_name: chapter_name.trim(),
    order_index: nextIndex,
  });

  return await ChapterRepo.save(chapter);
};

/* =========================
   GET BY MODULE
========================= */
exports.getChaptersByModule = async (module_id) => {
  const chapters = await ChapterRepo.find({
    where: { module_id: parseInt(module_id) },
    order: { order_index: "ASC" },
  });

  const quizzes = await quizRepo.find({
  select: ["quiz_id", "chapter_id"],
});

return chapters.map((ch) => {
  const chapterQuizzes = quizzes.filter(
    q => q.chapter_id === ch.chapter_id
  );

  return {
    ...ch,
    quiz_id: chapterQuizzes[0]?.quiz_id || null,
    quiz_count: chapterQuizzes.length 
  };
});
};

/* =========================
   GET BY ID
========================= */
exports.getChapterById = async (id) => {
  return await ChapterRepo.findOne({
    where: { chapter_id: parseInt(id) },
  });
};

/* =========================
   UPDATE
========================= */
exports.updateChapter = async (id, data) => {
  const chapter = await ChapterRepo.findOne({
    where: { chapter_id: parseInt(id) },
  });

  if (!chapter) return null;

  const { chapter_name, order_index } = data;

  if (chapter_name) chapter.chapter_name = chapter_name.trim();
  if (order_index !== undefined) chapter.order_index = order_index;

  await ChapterRepo.save(chapter);
  return chapter;
};

/* =========================
   DELETE + REINDEX
========================= */
exports.deleteChapter = async (id) => {
  const chapter = await ChapterRepo.findOne({
    where: { chapter_id: parseInt(id) },
  });

  if (!chapter) return null;

  const moduleId = chapter.module_id;

  await ChapterRepo.remove(chapter);

  //  reindex
  const remaining = await ChapterRepo.find({
    where: { module_id: moduleId },
    order: { order_index: "ASC" },
  });

  for (let i = 0; i < remaining.length; i++) {
    remaining[i].order_index = i + 1;
    await ChapterRepo.save(remaining[i]);
  }

  return true;
};
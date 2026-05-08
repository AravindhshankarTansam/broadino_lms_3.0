const { AppDataSource } = require('../../config/db');

class ProgressService {


  async markComplete(userId, courseId, materialId) {
    const existing = await AppDataSource.query(
      'SELECT id FROM student_progress WHERE user_id = ? AND course_id = ? AND material_id = ?',
      [userId, courseId, materialId]
    );

    if (existing.length === 0) {
      await AppDataSource.query(
        'INSERT INTO student_progress (user_id, course_id, material_id) VALUES (?, ?, ?)',
        [userId, courseId, materialId]
      );
    }

    // Refresh course progress percent immediately to update the cached value
    await this.getCourseProgress(courseId, userId);

    return { success: true };
  }


  async getCourseProgress(courseId, userId) {
    const modules = await AppDataSource.query(
      'SELECT module_id, module_name FROM modules WHERE course_id = ? ORDER BY order_index ASC',
      [courseId]
    );

    let totalRequiredItems = 0;
    let completedRequiredItems = 0;
    const modulesProgress = [];

    const completedMaterials = await AppDataSource.query(
      'SELECT material_id FROM student_progress WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    const completedMaterialIds = completedMaterials.map(m => m.material_id);

    const attempts = await AppDataSource.query(
      `SELECT quiz_id, passed, status FROM quiz_attempts WHERE user_id = ? AND passed = 1`,
      [userId]
    );
    const completedQuizIds = attempts.map(a => a.quiz_id);

    for (const mod of modules) {
      const chapters = await AppDataSource.query(
        'SELECT chapter_id, chapter_name FROM chapters WHERE module_id = ? ORDER BY order_index ASC',
        [mod.module_id]
      );

      let modRequired = 0;
      let modCompleted = 0;
      const chaptersProgress = [];

      for (const ch of chapters) {
        const materials = await AppDataSource.query(
          `SELECT material_id, material_name, is_mandatory, is_downloadable
           FROM chapter_materials
           WHERE chapter_id = ? AND is_mandatory = 1 AND is_downloadable = 0`,
          [ch.chapter_id]
        );

        const quizzes = await AppDataSource.query(
          `SELECT quiz_id, title, is_mandatory
           FROM quizzes
           WHERE chapter_id = ? AND is_mandatory = 1`,
          [ch.chapter_id]
        );

        let chRequired = materials.length + quizzes.length;
        let chCompleted = 0;

        const mappedMaterials = materials.map(mat => {
          const isDone = completedMaterialIds.includes(mat.material_id);
          if (isDone) chCompleted++;
          return {
            material_id: mat.material_id,
            material_name: mat.material_name,
            is_completed: isDone
          };
        });

        const mappedQuizzes = quizzes.map(qz => {
          const isDone = completedQuizIds.includes(qz.quiz_id);
          if (isDone) chCompleted++;
          return {
            quiz_id: qz.quiz_id,
            title: qz.title,
            is_completed: isDone
          };
        });

        modRequired += chRequired;
        modCompleted += chCompleted;

        const chPercent = chRequired > 0 ? (chCompleted / chRequired) * 100 : 0;

        chaptersProgress.push({
          chapter_id: ch.chapter_id,
          chapter_name: ch.chapter_name,
          total_required: chRequired,
          completed: chCompleted,
          is_completed: chRequired > 0 && chCompleted === chRequired,
          completion_percent: Math.round(chPercent),
          materials: mappedMaterials,
          quizzes: mappedQuizzes
        });
      }

      totalRequiredItems += modRequired;
      completedRequiredItems += modCompleted;

      const modPercent = modRequired > 0 ? (modCompleted / modRequired) * 100 : 0;

      modulesProgress.push({
        module_id: mod.module_id,
        module_name: mod.module_name,
        total_required: modRequired,
        completed: modCompleted,
        is_completed: modRequired > 0 && modCompleted === modRequired,
        completion_percent: Math.round(modPercent),
        chapters: chaptersProgress
      });
    }

    const overallPercent = totalRequiredItems > 0 ? (completedRequiredItems / totalRequiredItems) * 100 : 0;

    // Cache the percentage directly on the enrollment row to keep things fast & updated
    try {
      await AppDataSource.query(
        'UPDATE enrollments SET progress_percent = ? WHERE user_id = ? AND course_id = ?',
        [Math.round(overallPercent), userId, courseId]
      );
    } catch (err) {
      // Ignore if update fails or table is locked
    }

    return {
      course_id: parseInt(courseId),
      user_id: parseInt(userId),
      total_required_items: totalRequiredItems,
      completed_required_items: completedRequiredItems,
      completion_percent: Math.round(overallPercent),
      modules: modulesProgress,
    };
  }
}

module.exports = new ProgressService();

const { AppDataSource } = require("../../config/db");
const audit = require("../audit/audit.service");

//  role check
const requireAdmin = (user) => {
  if (!["admin"].includes(user.role)) {
    throw new Error("Unauthorized");
  }
};
exports.createQuiz = async (user, data) => {
      console.log("USER:", user);
      console.log("BODY:", data);
  requireAdmin(user);

  return AppDataSource.transaction(async (manager) => {

    const quizRepo = manager.getRepository("Quiz");
    const questionRepo = manager.getRepository("Question");
    const optionRepo = manager.getRepository("Option");

    const quiz = await quizRepo.save({
      chapter_id: data.chapter_id,
      title: data.title,
      total_marks: data.total_marks,
      max_attempts: data.max_attempts || 5,
      passing_percent: data.passing_percent || 50,
      time_limit_seconds: data.time_limit_seconds || 0,
      shuffle_questions: data.shuffle_questions || false,
      shuffle_options: data.shuffle_options || false,
      allow_back_navigation: data.allow_back_navigation ?? true
    });

    for (const [i, q] of data.questions.entries()) {

      const requires_manual_review =
        ["short_answer", "file_upload"].includes(q.question_type);

      const question = await questionRepo.save({
        quiz_id: quiz.quiz_id,
        question_text: q.question_text,
        question_type: q.question_type,
        marks: q.marks,
        order_index: i,
        requires_manual_review
      });

      /* ================= OBJECTIVE ================= */
      if (["mcq", "true_false"].includes(q.question_type)) {

        if (!q.options || q.options.length === 0) {
          throw new Error("Options required");
        }

        const correctCount = q.options.filter(o => o.is_correct).length;

        if (q.question_type === "true_false") {
          if (correctCount !== 1) {
            throw new Error("True/False must have exactly one correct answer");
          }
        }

        if (q.question_type === "mcq") {
          if (correctCount < 1) {
            throw new Error("At least one correct option required");
          }
        }
        for (const [i, q] of data.questions.entries()) {
          if (["mcq", "true_false"].includes(q.question_type)) {
            const correctCount = q.options.filter(o => o.is_correct).length;

            console.log(`Q${i + 1} correctCount:`, correctCount);
            console.log("OPTIONS:", q.options);

            if (q.question_type === "mcq" && correctCount < 1) {
              throw new Error(`Q${i + 1}: At least one correct option required`);
            }
          }
        }
        
        await optionRepo.save(
          q.options.map((o, idx) => ({
            question_id: question.question_id,
            option_text: o.option_text,
            is_correct: o.is_correct,
            order_index: idx
          }))
        );
      }
    }
        const handle = (res, promise) => {
      promise
        .then(data => res.json(data))
        .catch(err => {
          console.error(" FULL ERROR OBJECT:", err);
          console.error(" ERROR MESSAGE:", err.message);
          console.error(" ERROR QUERY:", err.query);
          console.error(" ERROR PARAMETERS:", err.parameters);

          res.status(400).json({ error: err.message });
        });
    };

    await audit.logAudit(manager, {
      user_id: user.id,
      action: "CREATE",
      entity: "Quiz",
      entity_id: quiz.quiz_id,
      new_data: data
    });

    return { quiz_id: quiz.quiz_id };
  });
};

exports.getAllQuizzes = async () => {
  const repo = AppDataSource.getRepository("Quiz");

  return repo.find({
    select: [
      "quiz_id",
      "title",
      "chapter_id",
      "total_marks"
    ],
    order: { quiz_id: "DESC" }
  });
};

exports.getQuizById = async (quiz_id) => {
  const repo = AppDataSource.getRepository("Quiz");

  const quiz = await repo.findOne({
    where: { quiz_id }
  });

  if (!quiz) throw new Error("Quiz not found");

  return quiz;
};

exports.getQuestionsByQuiz = async (quiz_id) => {
  const repo = AppDataSource.getRepository("Question");

  return repo.find({
    where: { quiz_id },
    relations: ["options"], 
    order: { order_index: "ASC" }
  });
};

exports.updateQuiz = async (user, quiz_id, data) => {
  requireAdmin(user);

  return AppDataSource.transaction(async (manager) => {

    const quizRepo = manager.getRepository("Quiz");
    const questionRepo = manager.getRepository("Question");
    const optionRepo = manager.getRepository("Option");

    const oldQuiz = await quizRepo.findOne({
      where: { quiz_id },
      relations: ["questions", "questions.options"]
    });

    if (!oldQuiz) throw new Error("Quiz not found");

    await quizRepo.update(quiz_id, {
      title: data.title,
      max_attempts: data.max_attempts,
      passing_percent: data.passing_percent,
      time_limit_seconds: data.time_limit_seconds,
      shuffle_questions: data.shuffle_questions,
      shuffle_options: data.shuffle_options,
      allow_back_navigation: data.allow_back_navigation
    });

    await questionRepo.delete({ quiz_id });

    for (const [i, q] of data.questions.entries()) {

      const requires_manual_review =
        ["short_answer", "file_upload"].includes(q.question_type);

      const question = await questionRepo.save({
        quiz_id,
        question_text: q.question_text,
        question_type: q.question_type,
        marks: q.marks,
        order_index: i,
        requires_manual_review
      });

      if (["mcq", "true_false"].includes(q.question_type)) {

        const correctCount = q.options.filter(o => o.is_correct).length;

        if (q.question_type === "true_false" && correctCount !== 1) {
          throw new Error("True/False must have exactly one correct answer");
        }

        if (q.question_type === "mcq" && correctCount < 1) {
          throw new Error("At least one correct option required");
        }

        await optionRepo.save(
          q.options.map((o, idx) => ({
            question_id: question.question_id,
            option_text: o.option_text,
            is_correct: o.is_correct,
            order_index: idx
          }))
        );
      }
    }

    const newQuiz = await quizRepo.findOne({
      where: { quiz_id },
      relations: ["questions", "questions.options"]
    });

    await audit.logAudit(manager, {
      user_id: user.id,
      action: "UPDATE",
      entity: "Quiz",
      entity_id: quiz_id,
      old_data: oldQuiz,
      new_data: newQuiz
    });

    return { message: "Quiz updated" };
  });
};


exports.deleteQuiz = async (user, quiz_id) => {
  requireAdmin(user);

  return AppDataSource.transaction(async (manager) => {

    const repo = manager.getRepository("Quiz");

    const oldQuiz = await repo.findOne({
      where: { quiz_id },
      relations: ["questions", "questions.options"]
    });

    if (!oldQuiz) throw new Error("Quiz not found");

    await repo.delete({ quiz_id });

    await audit.logAudit(manager, {
      user_id: user.id,
      action: "DELETE",
      entity: "Quiz",
      entity_id: quiz_id,
      old_data: oldQuiz
    });

    return { message: "Quiz deleted" };
  });
};
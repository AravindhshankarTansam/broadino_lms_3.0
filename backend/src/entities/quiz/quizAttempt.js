const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "QuizAttempt",
  tableName: "quiz_attempts",

  columns: {
    attempt_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    user_id: {
      type: "int",
    },

    quiz_id: {
      type: "int",
    },

    chapter_id: {
      type: "int",
    },

    course_id: {
      type: "int",
    },

    attempt_number: {
      type: "int",
    },

    score_percent: {
      type: "decimal",
      precision: 5,
      scale: 2,
      nullable: true,
    },

    total_marks: {
      type: "int",
      nullable: true,
    },

    obtained_marks: {
      type: "int",
      nullable: true,
    },

    passed: {
      type: "boolean",
      nullable: true,
    },

    started_at: {
      type: "timestamp",
      createDate: true,
    },

    submitted_at: {
      type: "timestamp",
      nullable: true,
    },
    status: {
      type: "enum",
      enum: ["in_progress", "submitted", "evaluated"],
      default: "in_progress",
    },

    time_limit_seconds: {
      type: "int",
      nullable: true,
    },

    ip_address: {
      type: "varchar",
      nullable: true,
    },

    question_order: {
      type: "text", 
      nullable: true,
    },

    option_order: {
      type: "text", 
      nullable: true,
    },
  },

  relations: {
    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
      onDelete: "CASCADE",
    },

    quiz: {
      type: "many-to-one",
      target: "Quiz",
      joinColumn: { name: "quiz_id" },
      onDelete: "CASCADE",
    },

    answers: {
      type: "one-to-many",
      target: "QuizAnswer",
      inverseSide: "attempt",
    },

    
  },

  uniques: [
    {
      name: "UQ_user_quiz_attempt",
      columns: ["user_id", "quiz_id", "attempt_number"],
    },
  ],
});
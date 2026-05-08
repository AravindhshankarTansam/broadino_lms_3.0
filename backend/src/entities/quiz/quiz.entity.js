const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Quiz",
  tableName: "quizzes",

  columns: {
    quiz_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    chapter_id: {
      type: "int",
    },

    title: {
      type: "varchar",
      nullable: true,
    },

    is_mandatory: {
      type: "boolean",
      default: true,
    },

    total_marks: {
      type: "int",
      default: 0,
    },

    passing_percent: {
      type: "decimal",
      precision: 5,
      scale: 2,
      default: 50.0,
    },

    created_at: {
      type: "timestamp",
      createDate: true,
    },
    
    max_attempts: {
      type: "int",
      default: 5,
    },

    time_limit_seconds: {
      type: "int",
      nullable: true,
    },

    shuffle_questions: {
      type: "boolean",
      default: false,
    },

    shuffle_options: {
      type: "boolean",
      default: false,
    },
      allow_back_navigation: {  
      type: "boolean",
      default: true,
    },
  },

  relations: {
    chapter: {
      type: "many-to-one",
      target: "Chapter",
      joinColumn: { name: "chapter_id" },
      onDelete: "CASCADE",
    },

    questions: {
      type: "one-to-many",
      target: "Question",
      inverseSide: "quiz",
    },
  },
      indices: [
      { columns: ["chapter_id"] }
    ],
});
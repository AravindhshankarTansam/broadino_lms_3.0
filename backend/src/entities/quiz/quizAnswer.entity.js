const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "QuizAnswer",
  tableName: "quiz_answers",

  columns: {
    answer_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    attempt_id: {
      type: "int",
    },

    question_id: {
      type: "int",
    },

    option_id: {
      type: "int",
      nullable: true,
    },

    
    answer_text: {
      type: "text",
      nullable: true,
    },

  
      file_url: {
        type: "varchar",
        nullable: true,
      },

      
      manual_score: {
        type: "int",
        nullable: true,
      },

      reviewed_by: {
        type: "int",
        nullable: true,
      },

      reviewed_at: {
        type: "timestamp",
        nullable: true,
      },

    is_correct: {
      type: "boolean",
      nullable: true,
    },
  },

  relations: {
    attempt: {
      type: "many-to-one",
      target: "QuizAttempt",
      joinColumn: { name: "attempt_id" },
      onDelete: "CASCADE",
    },

    question: {
      type: "many-to-one",
      target: "Question",
      joinColumn: { name: "question_id" },
      onDelete: "CASCADE",
    },

    option: {
      type: "many-to-one",
      target: "Option",
      joinColumn: { name: "option_id" },
      onDelete: "CASCADE",
    },
  },

  indices: [
    { columns: ["attempt_id"] },
    { columns: ["question_id"] },
  ],
});
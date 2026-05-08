const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Question",
  tableName: "quiz_questions",

  columns: {
    question_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    quiz_id: {
      type: "int",
    },

    question_text: {
      type: "text",
    },

   
    question_type: {
      type: "enum",
      enum: ["mcq", "true_false", "short_answer", "file_upload"],
      default: "mcq",
    },

    marks: {
      type: "int",
      default: 1,
    },

    order_index: {
      type: "int",
      default: 0,
    },

   
    correct_answer_text: {
      type: "text",
      nullable: true,
    },

   
    file_required: {
      type: "boolean",
      default: false,
    },
  },

  relations: {
    quiz: {
      type: "many-to-one",
      target: "Quiz",
      joinColumn: { name: "quiz_id" },
      onDelete: "CASCADE",
    },

    options: {
      type: "one-to-many",
      target: "Option",
      inverseSide: "question",
    },
  },

  uniques: [
    {
      name: "UQ_quiz_question_order",
      columns: ["quiz_id", "order_index"],
    },
  ],
      indices: [
      { columns: ["quiz_id"] }
    ],
});
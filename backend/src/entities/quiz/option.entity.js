const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Option",
  tableName: "quiz_options",

  columns: {
    option_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    question_id: {
      type: "int",
    },

    //  CHANGED: text → varchar (indexable)
    option_text: {
      type: "varchar",
      length: 500,
    },

    is_correct: {
      type: "boolean",
      default: false,
    },
    order_index: {
      type: "int",
      default: 0,
    }
  },

  relations: {
    question: {
      type: "many-to-one",
      target: "Question",
      joinColumn: { name: "question_id" },
      onDelete: "CASCADE",
    },
  },

  uniques: [
    {
      name: "UQ_question_option_text",
      columns: ["question_id", "option_text"],
    },
  ],

  indices: [
    {
      columns: ["question_id"], 
    },
  ],
});
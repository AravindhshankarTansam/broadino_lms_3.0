const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Module",
  tableName: "modules",

  columns: {
    module_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    course_id: {
      type: "int",
    },

    module_name: {
      type: "varchar",
    },

    order_index: {
      type: "int",
      default: 0,
    },
  },

  relations: {
    course: {
      type: "many-to-one",
      target: "Course",
      joinColumn: { name: "course_id" },
      onDelete: "CASCADE", //  important
      onUpdate: "CASCADE",
    },
  },
});
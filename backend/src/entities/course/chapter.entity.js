const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Chapter",
  tableName: "chapters",

  columns: {
    chapter_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    module_id: {
      type: "int",
    },

    chapter_name: {
      type: "varchar",
    },

    order_index: {
      type: "int",
      default: 0,
    },
  },

  relations: {
    module: {
      type: "many-to-one",
      target: "Module",
      joinColumn: { name: "module_id" },
      onDelete: "CASCADE",   //  important
      onUpdate: "CASCADE",
    },
    
  },
});
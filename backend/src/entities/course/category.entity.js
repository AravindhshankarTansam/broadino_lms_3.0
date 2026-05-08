const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Category",
  tableName: "categories",
  columns: {
    category_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    category_name: {
      type: "varchar",
      unique: true,
    },
  },
});
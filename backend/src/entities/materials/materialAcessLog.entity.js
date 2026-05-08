const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "MaterialAccessLog",
  tableName: "material_access_logs",

  columns: {
    id: {
      primary: true,
      type: "int",
      generated: true,
    },

    user_id: { 
      type: "int",
      nullable: true, 
    },

    material_id: {
      type: "int",
      nullable: true,
    },

    course_id: {
      type: "int",
      nullable: true,
    },

    chapter_id: {
      type: "int",
      nullable: true,
    },

    accessed_at: {
      type: "timestamp",
      createDate: true,
    },
  },

  relations: {
    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
      onDelete: "SET NULL",
    },

    material: {
      type: "many-to-one",
      target: "Material",
      joinColumn: { name: "material_id" },
      onDelete: "SET NULL",
    },

    course: {
      type: "many-to-one",
      target: "Course",
      joinColumn: { name: "course_id" },
      onDelete: "SET NULL",
    },

    chapter: {
      type: "many-to-one",
      target: "Chapter",
      joinColumn: { name: "chapter_id" },
      onDelete: "SET NULL",
    },
  },
});
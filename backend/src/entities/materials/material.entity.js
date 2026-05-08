const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Material",
  tableName: "chapter_materials",

  columns: {
    material_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    chapter_id: {
      type: "int",
    },

    material_name: {
      type: "varchar",
    },

    material_type: {
      type: "varchar",
    },

    storage_type: {
      type: "enum",
      enum: ["file", "scorm"],
      default: "file",
    },

    // 🔐 NEVER expose
    file_path: {
      type: "text",
      nullable: true,
    },

    scorm_path: {
      type: "varchar",
      nullable: true,
    },

    file_size_kb: {
      type: "decimal",
      nullable: true,
    },

    is_downloadable: {
      type: "boolean",
      default: false,
    },

    is_mandatory: {
      type: "boolean",
      default: true,
    },

    upload_date: {
      type: "timestamp",
      createDate: true,
    },
  },

  relations: {
    chapter: {
      type: "many-to-one",
      target: "Chapter",
      joinColumn: { name: "chapter_id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
  },
});
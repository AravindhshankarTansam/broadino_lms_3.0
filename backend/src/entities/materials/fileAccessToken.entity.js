const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "FileAccessToken",
  tableName: "file_access_tokens",

  columns: {
    id: {
      primary: true,
      type: "int",
      generated: true,
    },

    token: {
      type: "varchar",
      unique: true,
    },

    material_id: {
      type: "int",
      nullable: true,
    },
    file_path: {
      type: "text",
      nullable: false, // keep strict
    },

    user_id: {
      type: "int",
    },

    type: {
      type: "enum",
      enum: ["material", "scorm", "course_video"],
      default: "material",
    },

    session_id: {
      type: "varchar",
      nullable: true,
    },

    expires_at: {
      type: "timestamp",
      nullable: true,
    },

    used: {
      type: "boolean",
      default: false,
    },

    created_at: {
      type: "timestamp",
      createDate: true,
    },
  },

  relations: {
    material: {
      type: "many-to-one",
      target: "Material",
      joinColumn: { name: "material_id" },
      onDelete: "CASCADE",
    },

    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
      onDelete: "CASCADE",
    },
  },

  indices: [
    {
      name: "IDX_TOKEN",
      columns: ["token"],
    },
    {
      name: "IDX_USER",
      columns: ["user_id"],
    },
  ],
});
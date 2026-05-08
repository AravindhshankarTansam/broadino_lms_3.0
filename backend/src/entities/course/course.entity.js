const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Course",
  tableName: "courses",

  columns: {
    course_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    course_name: {
      type: "varchar",
      length: 255,
    },

    slug: {
      type: "varchar",
      unique: true,
      nullable: true,
    },

    category_id: {
      type: "int",
      nullable: true,
    },

    description: {
      type: "text",
      nullable: true,
    },

    requirements: {
      type: "text",
      nullable: true,
    },

    course_image: {
      type: "text",
      nullable: true,
    },

    course_video: {
      type: "text",
      nullable: true,
    },

    pricing_type: {
      type: "enum",
      enum: ["free", "paid"],
      default: "free",
    },

    price_amount: {
      type: "decimal",
      precision: 10,
      scale: 2,
      default: 0,
    },

    is_active: {
      type: "boolean",
      default: true,
    },

    status: {
      type: "enum",
      enum: ["draft", "published", "archived"],
      default: "draft",
    },

    created_by: {
      type: "int",
      nullable: true,
    },

    created_at: {
      type: "timestamp",
      createDate: true,
    },

    updated_at: {
      type: "timestamp",
      updateDate: true,
    },
  },

  relations: {
    category: {
      type: "many-to-one",
      target: "Category",
      joinColumn: { name: "category_id" },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    },

    createdByUser: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "created_by" },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    },

    organizations: {
      type: "many-to-many",
      target: "Organization",
      joinTable: {
        name: "organization_courses",
        joinColumn: { name: "course_id", referencedColumnName: "course_id" },
        inverseJoinColumn: { name: "organization_id", referencedColumnName: "id" },
      },
    },

    institutions: {
      type: "one-to-many",
      target: "InstitutionCourse",
      inverseSide: "course",
    },
  },

  indices: [
    {
      name: "IDX_COURSE_CATEGORY",
      columns: ["category_id"],
    },
    {
      name: "IDX_COURSE_CREATED_BY",
      columns: ["created_by"],
    },
  ],
});
const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'Organization',
  tableName: 'organizations',
  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true,
    },
    name: {
      type: 'varchar',
      length: 255,
    },
    description: {
      type: 'text',
      nullable: true,
    },
    isActive: {
      type: 'boolean',
      default: true,
    },
    createdAt: {
      type: 'timestamp',
      createDate: true,
    },
    updatedAt: {
      type: 'timestamp',
      updateDate: true,
    },
  },
  relations: {
    institutions: {
      type: 'one-to-many',
      target: 'Institution',
      inverseSide: 'organization',
      cascade: true,
    },
    courses: {
      type: 'many-to-many',
      target: 'Course',
      inverseSide: 'organizations',
    },
  },
});

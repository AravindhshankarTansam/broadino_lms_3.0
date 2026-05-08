const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'Institution',
  tableName: 'institutions',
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
    email: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    phone: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    street: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    city: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    state: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    zipCode: {
      type: 'varchar',
      length: 20,
      nullable: true,
    },
    businessModel: {
      type: 'enum',
      enum: ['B2B', 'B2C'],
      default: 'B2B',
    },
    institutionType: {
      type: 'enum',
      enum: ['school', 'university', 'bootcamp'],
      default: 'school',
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
    organization: {
      type: 'many-to-one',
      target: 'Organization',
      joinColumn: { name: 'organization_id' },
      inverseSide: 'institutions',
      onDelete: 'CASCADE',
    },
    courses: {
      type: 'one-to-many',
      target: 'InstitutionCourse',
      inverseSide: 'institution',
    },
  },
});

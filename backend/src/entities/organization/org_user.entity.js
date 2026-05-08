const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'OrgUser',
  tableName: 'org_users',
  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true,
    },
    name: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    email: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    passwordHash: {
      type: 'varchar',
      length: 255,
    },
    role: {
      type: 'enum',
      enum: ['principal', 'teacher', 'student', 'sr_super', 'super', 'admin', 'hod', 'professor', 'instructor'],
    },
    // Student specific
    registerNo: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    academicYear: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    grade: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    // Teacher specific
    grades: {
      type: 'simple-json',
      nullable: true,
    },
    isActive: {
      type: 'boolean',
      default: true,
    },
    managed_principals: {
      type: 'simple-json',
      nullable: true,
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
      onDelete: 'CASCADE',
    },
    institution: {
      type: 'many-to-one',
      target: 'Institution',
      joinColumn: { name: 'institution_id' },
      onDelete: 'CASCADE',
    },
    subGroup: {
      type: 'many-to-one',
      target: 'SubGroup',
      joinColumn: { name: 'sub_group_id' },
      nullable: true,
      onDelete: 'SET NULL',
    },
    enrollments: {
      type: 'one-to-many',
      target: 'Enrollment',
      inverseSide: 'user',
    },
  },
});

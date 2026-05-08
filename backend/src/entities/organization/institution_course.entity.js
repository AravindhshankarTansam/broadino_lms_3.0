const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'InstitutionCourse',
  tableName: 'institution_courses',
  columns: {
    institution_id: {
      primary: true,
      type: 'int',
    },
    course_id: {
      primary: true,
      type: 'int',
    },
    status: {
      type: 'enum',
      enum: ['active', 'inactive'],
      default: 'active',
    },
    expires_at: {
      type: 'datetime',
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
    institution: {
      type: 'many-to-one',
      target: 'Institution',
      joinColumn: { name: 'institution_id' },
      onDelete: 'CASCADE',
    },
    course: {
      type: 'many-to-one',
      target: 'Course',
      joinColumn: { name: 'course_id', referencedColumnName: 'course_id' },
      onDelete: 'CASCADE',
    },
  },
});

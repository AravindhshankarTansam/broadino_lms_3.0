const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'StudentProgress',
  tableName: 'student_progress',

  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true,
    },
    is_completed: {
      type: 'boolean',
      default: true,
    },
    completed_at: {
      type: 'timestamp',
      createDate: true,
    },
  },

  relations: {
    user: {
      type: 'many-to-one',
      target: 'OrgUser',
      joinColumn: {
        name: 'user_id',
        referencedColumnName: 'id',
      },
      onDelete: 'CASCADE',
    },
    course: {
      type: 'many-to-one',
      target: 'Course',
      joinColumn: {
        name: 'course_id',
        referencedColumnName: 'course_id',
      },
      onDelete: 'CASCADE',
    },
    material: {
      type: 'many-to-one',
      target: 'Material',
      joinColumn: {
        name: 'material_id',
        referencedColumnName: 'material_id',
      },
      onDelete: 'CASCADE',
    },
  },
});

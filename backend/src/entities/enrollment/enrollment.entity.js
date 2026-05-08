const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'Enrollment',
  tableName: 'enrollments',

  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true,
    },

    createdAt: {
      type: 'timestamp',
      createDate: true,
    },
    status: {
      type: 'enum',
      enum: ['active', 'inactive', 'completed'],
      default: 'active',
    },
    type: {
      type: 'enum',
      enum: ['assigned', 'self_enrollment'],
      default: 'assigned',
    },
    progress_percent: {
      type: 'decimal',
      precision: 5,
      scale: 2,
      default: 0.0,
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
    enrolledBy: {
      type: 'many-to-one',
      target: 'OrgUser',
      joinColumn: {
        name: 'enrolled_by_id',
        referencedColumnName: 'id',
      },
      nullable: true,
      onDelete: 'SET NULL',
    },
  },

  //  IMPORTANT — PREVENT TYPEORM FROM TOUCHING INDEXES
});
const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'SubGroup',
  tableName: 'sub_groups',

  columns: {
    id: { primary: true, type: 'int', generated: true },
    name: { type: 'varchar' },
    type: {
      type: 'enum',
      enum: ['grade', 'department', 'batch', 'team'],
    },
    createdAt: { type: 'timestamp', createDate: true },
  },

  relations: {
    institution: {
      type: 'many-to-one',
      target: 'Institution',
      joinColumn: { name: 'institution_id' },
      onDelete: 'CASCADE',
    },
  },
});
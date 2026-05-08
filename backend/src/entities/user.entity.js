const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'User',
  tableName: 'user',
  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true,
    },

    email: {
      type: 'varchar',
      unique: true,
    },

    passwordHash: {
      type: 'varchar',
    },

    username: {
      type: 'varchar',
    },

    phoneNumber: {
      type: 'varchar',
      nullable: true,
    },

    role: {
      type: 'enum',
      enum: ['admin', 'superadmin'], // 🔥 restrict for now
      default: 'admin',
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
});
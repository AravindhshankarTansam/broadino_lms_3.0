const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "AuditLog",
  tableName: "audit_logs",

  columns: {
    log_id: {
      primary: true,
      type: "int",
      generated: true,
    },

    user_id: {
      type: "int",
    },

    action: {
      type: "varchar", 
    },

    entity: {
      type: "varchar", 
    },

    entity_id: {
      type: "int",
    },

    old_data: {
      type: "text",
      nullable: true,
    },

    new_data: {
      type: "text",
      nullable: true,
    },

    created_at: {
      type: "timestamp",
      createDate: true,
    },
  },
});
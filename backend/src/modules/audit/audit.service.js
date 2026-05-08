const { AppDataSource } = require("../../config/db");

exports.logAudit = async (manager, {
  user_id,
  action,
  entity,
  entity_id,
  old_data,
  new_data
}) => {

  const repo = manager.getRepository("AuditLog");

  await repo.save({
    user_id,
    action,
    entity,
    entity_id,
    old_data: old_data ? JSON.stringify(old_data) : null,
    new_data: new_data ? JSON.stringify(new_data) : null
  });
};
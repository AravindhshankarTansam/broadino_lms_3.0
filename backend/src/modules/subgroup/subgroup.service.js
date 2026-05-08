exports.createSubGroup = async (data) => {
  const { AppDataSource } = require('../../config/db');
  const subGroupRepo = AppDataSource.getRepository('SubGroup');
  
  const { name, type, institution_id } = data;

  if (!name || !type || !institution_id) {
    throw new Error('Missing required fields');
  }

  return await subGroupRepo.save({
    name,
    type,
    institution: { id: institution_id },
  });
};

exports.assignSubGroupToUser = async (user_id, sub_group_id) => {
  const { AppDataSource } = require('../../config/db');
  const userRepo = AppDataSource.getRepository('OrgUser');

  const user = await userRepo.findOne({
    where: { id: user_id },
    relations: ['institution'],
  });

  if (!user) throw new Error('User not found');

  await userRepo.update(user_id, {
    subGroup: { id: sub_group_id },
  });

  return { message: 'SubGroup assigned successfully' };
};

exports.getSubGroupsByInstitution = async (institution_id) => {
  const { AppDataSource } = require('../../config/db');
  const subGroupRepo = AppDataSource.getRepository('SubGroup');

  return await subGroupRepo.find({
    where: { institution: { id: institution_id } },
  });
};

exports.getUsersBySubGroup = async (sub_group_id) => {
  const { AppDataSource } = require('../../config/db');
  const userRepo = AppDataSource.getRepository('OrgUser');

  return await userRepo.find({
    where: { subGroup: { id: sub_group_id } },
    relations: ['subGroup', 'institution'],
  });
};
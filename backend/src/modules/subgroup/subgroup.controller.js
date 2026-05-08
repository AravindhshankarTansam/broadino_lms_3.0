const service = require('./subgroup.service');

exports.createSubGroup = async (req, res) => {
  try {
    const result = await service.createSubGroup(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.assignSubGroupToUser = async (req, res) => {
  try {
    const { user_id, sub_group_id } = req.body;

    const result = await service.assignSubGroupToUser(
      user_id,
      sub_group_id
    );

    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getSubGroupsByInstitution = async (req, res) => {
  try {
    const result = await service.getSubGroupsByInstitution(
      req.params.institution_id
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsersBySubGroup = async (req, res) => {
  try {
    const result = await service.getUsersBySubGroup(
      req.params.sub_group_id
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
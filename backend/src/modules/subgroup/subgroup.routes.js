const express = require('express');
const router = express.Router();
const controller = require('./subgroup.controller');

router.post('/', controller.createSubGroup);

router.post('/assign', controller.assignSubGroupToUser);

router.get(
  '/institution/:institution_id',
  controller.getSubGroupsByInstitution
);

router.get(
  '/:sub_group_id/users',
  controller.getUsersBySubGroup
);

module.exports = router;
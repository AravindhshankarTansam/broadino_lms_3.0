const express = require('express');
const userController = require('./user.controller');
const authMiddleware = require('../../middleware/auth.middleware');
const rbacMiddleware = require('../rbac/rbac.middleware');
const { ROLES } = require('../rbac/roles');

const router = express.Router();

router.post(
  '/', 
  authMiddleware, 
  rbacMiddleware.checkRole(ROLES.ADMIN), 
  userController.create
);

module.exports = router;

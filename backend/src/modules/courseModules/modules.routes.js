const express = require("express");
const router = express.Router();

const {
  createModule,
  getModulesByCourse,
  updateModule,
  deleteModule,
} = require("./modules.controller");

const authenticateUser = require("../../middleware/auth.middleware");
// const { authorizeRoles } = require("../../middleware/roleMiddleware");


router.post("/", authenticateUser, createModule);

router.get("/course/:course_id", authenticateUser, getModulesByCourse);

router.put("/:id", authenticateUser, updateModule);

router.delete("/:id", authenticateUser, deleteModule);

module.exports = router;
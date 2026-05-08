const express = require("express");
const router = express.Router();

const {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("./category.controller");

const authenticateUser = require("../../middleware/auth.middleware");
// const { authorizeRoles } = require("../../middleware/roleMiddleware");


router.get("/", authenticateUser, getCategories);

router.post("/", authenticateUser, addCategory);

router.put("/:category_id", authenticateUser, updateCategory);

router.delete("/:category_id", authenticateUser, deleteCategory);

module.exports = router;
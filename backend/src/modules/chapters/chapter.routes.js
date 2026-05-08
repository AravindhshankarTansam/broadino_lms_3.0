const express = require("express");
const router = express.Router();

const {
  createChapter,
  getChaptersByModule,
  getChapterById,
  updateChapter,
  deleteChapter,
} = require("./chapter.controller");

const authenticateUser = require("../../middleware/auth.middleware");
// const { authorizeRoles } = require("../../middleware/roleMiddleware");

router.post("/", authenticateUser,createChapter);

router.get("/module/:module_id", authenticateUser, getChaptersByModule);

router.get("/:id", authenticateUser, getChapterById);

router.put("/:id", authenticateUser, updateChapter);

router.delete("/:id", authenticateUser, deleteChapter);

module.exports = router;
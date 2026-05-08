const express = require("express");
const router = express.Router();

const {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  getQuestionsByQuiz,
  updateQuiz,
  deleteQuiz,
} = require("./quiz.controller");

const authenticateUser = require("../../middleware/auth.middleware");
// const { authorizeRoles } = require("../../middleware/roleMiddleware");

/* =========================
   ROUTES
========================= */
router.get("/", authenticateUser, getAllQuizzes);

router.get("/:quiz_id", authenticateUser, getQuizById);

router.get("/:quiz_id/questions", authenticateUser, getQuestionsByQuiz);

router.post("/", authenticateUser, createQuiz);


router.put("/:quiz_id", authenticateUser, updateQuiz);


router.delete("/:quiz_id", authenticateUser, deleteQuiz);

module.exports = router;
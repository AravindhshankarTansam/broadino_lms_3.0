const service = require("./quiz.service");

const handle = (res, promise) => {
  promise
    .then(data => res.json(data))
    .catch(err => res.status(400).json({ error: err.message }));
};

exports.createQuiz = (req, res) =>
  handle(res, service.createQuiz(req.user, req.body));

exports.getAllQuizzes = (req, res) =>
  handle(res, service.getAllQuizzes());

exports.getQuizById = (req, res) =>
  handle(res, service.getQuizById(req.params.quiz_id));

exports.getQuestionsByQuiz = (req, res) =>
  handle(res, service.getQuestionsByQuiz(req.params.quiz_id));

exports.updateQuiz = (req, res) =>
  handle(res, service.updateQuiz(req.user, req.params.quiz_id, req.body));

exports.deleteQuiz = (req, res) =>
  handle(res, service.deleteQuiz(req.user, req.params.quiz_id));
const express = require('express');
const router = express.Router();
const progressController = require('./progress.controller');

router.post('/complete', progressController.markComplete);
router.get('/complete', (req, res) => {
  res.status(405).json({ message: 'Please use POST to mark progress as complete.' });
});
router.get('/course/:courseId/user/:userId', progressController.getCourseProgress);

module.exports = router;

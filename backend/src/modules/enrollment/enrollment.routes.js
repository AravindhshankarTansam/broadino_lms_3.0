const express = require('express');
const router = express.Router();
const enrollmentController = require('./enrollment.controller');
const authenticateUser = require('../../middleware/auth.middleware');

router.use(authenticateUser);

router.post('/enroll', enrollmentController.enrollUser);
router.get('/my-courses', enrollmentController.getMyCourses);
router.get('/user/:userId', enrollmentController.getUserEnrollments);
router.delete('/:userId/:courseId', enrollmentController.unenrollUser);
router.get('/course/:courseId/students', enrollmentController.getCourseEnrolledStudents);

module.exports = router;

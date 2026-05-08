const enrollmentService = require('./enrollment.service');

exports.enrollUser = async (req, res) => {
  try {
    const { userId, courseId, type } = req.body;
    const enrolledById = req.user.id;

    const enrollment = await enrollmentService.enrollUser(userId, courseId, enrolledById, type);

    res.status(201).json({
      success: true,
      message: 'User enrolled successfully',
      data: enrollment
    });
  } catch (err) {
    console.error('Enroll User Error:', err);
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.getMyCourses = async (req, res) => {
  try {
    const enrollments = await enrollmentService.getUserEnrollments(req.user.id);
    const courses = enrollments.map(e => ({
      ...e.course,
      enrollment_id: e.id,
      enrollment_status: e.status,
      enrollment_type: e.type,
      enrolled_at: e.createdAt,
      license: e.license
    }));

    res.json({
      success: true,
      data: courses
    });
  } catch (err) {
    console.error('Get My Courses Error:', err);
    res.status(500).json({
      success: false,
      message: 'Fetch failed'
    });
  }
};

exports.unenrollUser = async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    await enrollmentService.unenrollUser(userId, courseId);

    res.json({
      success: true,
      message: 'User unenrolled successfully'
    });
  } catch (err) {
    console.error('Unenroll User Error:', err);
    res.status(500).json({
      success: false,
      message: 'Unenroll failed'
    });
  }
};

exports.getUserEnrollments = async (req, res) => {
  try {
    const { userId } = req.params;
    const enrollments = await enrollmentService.getUserEnrollments(userId);
    const courses = enrollments.map(e => ({
      ...e.course,
      enrollment_id: e.id,
      enrollment_status: e.status,
      enrollment_type: e.type,
      enrolled_at: e.createdAt,
      license: e.license
    }));

    res.json({
      success: true,
      data: courses
    });
  } catch (err) {
    console.error('Get User Enrollments Error:', err);
    res.status(500).json({
      success: false,
      message: 'Fetch failed'
    });
  }
};

exports.getCourseEnrolledStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { institutionId } = req.query;
    const students = await enrollmentService.getCourseEnrolledStudents(courseId, institutionId);
    res.json({
      success: true,
      data: students
    });
  } catch (err) {
    console.error('Get Course Enrolled Students Error:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Fetch failed'
    });
  }
};

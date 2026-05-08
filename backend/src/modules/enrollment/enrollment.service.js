const { AppDataSource } = require('../../config/db');

class EnrollmentService {
  get enrollmentRepo() { return AppDataSource.getRepository('Enrollment'); }
  get userRepo() { return AppDataSource.getRepository('OrgUser'); }
  get courseRepo() { return AppDataSource.getRepository('Course'); }
  get instRepo() { return AppDataSource.getRepository('Institution'); }

  async enrollUser(userId, courseId, enrolledById = null, type = 'assigned') {
    console.log(`EnrollmentService.enrollUser: user=${userId}, course=${courseId}`);
    // 1. Check if user exists
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['institution']
    });
    if (!user) throw new Error('User not found');

    // 2. Check if course exists
    const course = await this.courseRepo.findOneBy({ course_id: courseId });
    if (!course) throw new Error('Course not found');

    // 3. (Optional) Check if institution has access to this course
    if (user.institution) {
      console.log(`Checking institution ${user.institution.id} access for course ${courseId}`);
      // Use a direct query on the junction table to be safe from metadata issues
      const accessCount = await AppDataSource.query(
        'SELECT COUNT(*) as count FROM institution_courses WHERE institution_id = ? AND course_id = ?',
        [user.institution.id, courseId]
      );
      
      if (parseInt(accessCount[0].count) === 0) {
        console.log(`🔗 Auto-linking course ${courseId} to institution ${user.institution.id}`);
        await AppDataSource.query(
          'INSERT IGNORE INTO institution_courses (institution_id, course_id) VALUES (?, ?)',
          [user.institution.id, courseId]
        );
      }
    }

    // 4. Check if already enrolled
    const existing = await this.enrollmentRepo.findOne({
      where: {
        user: { id: userId },
        course: { course_id: courseId }
      }
    });

    if (existing) {
      if (existing.status === 'active') return existing;
      existing.status = 'active';
      return await this.enrollmentRepo.save(existing);
    }

    // 5. Create enrollment
    const enrollment = this.enrollmentRepo.create({
      user: { id: userId },
      course: { course_id: courseId },
      enrolledBy: enrolledById ? { id: enrolledById } : null,
      type,
      status: 'active'
    });

    return await this.enrollmentRepo.save(enrollment);
  }

  async getUserEnrollments(userId) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['institution']
    });

    const enrollments = await this.enrollmentRepo.find({
      where: { user: { id: userId }, status: 'active' },
      relations: ['course']
    });

    const instId = user?.institution_id || user?.institution?.id;
    if (!instId) return enrollments;

    // Fetch licenses for this institution
    const licenses = await AppDataSource.query(
      'SELECT course_id, status, expires_at FROM institution_courses WHERE institution_id = ?',
      [instId]
    );

    const licenseMap = {};
    licenses.forEach(l => {
      licenseMap[l.course_id] = { status: l.status, expires_at: l.expires_at };
    });

    return enrollments.map(e => ({
      ...e,
      license: licenseMap[e.course.course_id] || { status: 'active', expires_at: null }
    }));
  }

  async unenrollUser(userId, courseId) {
    return await this.enrollmentRepo.delete({
      user: { id: userId },
      course: { course_id: courseId }
    });
  }

  async getCourseEnrolledStudents(courseId, institutionId) {
    const enrollments = await this.enrollmentRepo.find({
      where: { course: { course_id: Number(courseId) }, status: 'active' },
      relations: ['user', 'user.institution']
    });

    return enrollments
      .filter(e => e.user && (institutionId ? (e.user.institution_id === Number(institutionId) || (e.user.institution && e.user.institution.id === Number(institutionId))) : true))
      .map(e => ({
        id: e.user.id,
        name: e.user.name,
        email: e.user.email,
        role: e.user.role,
        registerNo: e.user.registerNo,
        grade: e.user.grade,
        academicYear: e.user.academicYear
      }));
  }
}

module.exports = new EnrollmentService();

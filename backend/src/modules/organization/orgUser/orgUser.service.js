const orgUserRepository = require('./orgUser.repository');
const crypto = require('crypto');
const { hashPassword } = require('../../../utils/crypto');
const enrollmentService = require('../../enrollment/enrollment.service');

class OrgUserService {
  async createOrgUser(userData) {
    const { password, ...rest } = userData;

    // Normalize IDs to numbers just in case
    rest.organization_id = rest.organization_id ? Number(rest.organization_id) : undefined;
    rest.institution_id = rest.institution_id ? Number(rest.institution_id) : undefined;

    // Ensure grades is an array if present
    if (rest.role === 'teacher' && !Array.isArray(rest.grades)) {
      rest.grades = [];
    }


    // Hash password
    const shaPassword = crypto
      .createHash('sha256')
      .update(password) // Default password if empty
      .digest('hex');

    const passwordHash = await hashPassword(shaPassword);

    try {
      const newUser = await orgUserRepository.create({
        ...rest,
        organization: rest.organization_id ? { id: rest.organization_id } : undefined,
        institution: rest.institution_id ? { id: rest.institution_id } : undefined,
        subGroup: rest.subgroup_id ? { id: Number(rest.subgroup_id) } : undefined,
        passwordHash
      });

      // Handle hierarchy mapping - Store principal IDs on the Superintendent record
      if (userData.role === 'super' && Array.isArray(userData.managedPrincipals)) {
        const { AppDataSource } = require('../../../config/db');
        const repo = AppDataSource.getRepository('OrgUser');
        await repo.update(newUser.id, { managed_principals: userData.managedPrincipals });
      }

      // Handle course enrollment if provided
      if (userData.course_id) {
        await enrollmentService.enrollUser(newUser.id, Number(userData.course_id), null, 'assigned');
      }
      if (Array.isArray(userData.course_ids)) {
        for (const cid of userData.course_ids) {
          if (cid) await enrollmentService.enrollUser(newUser.id, Number(cid), null, 'assigned');
        }
      }

      return newUser;
    } catch (err) {
      console.error('❌ DB Save Error:', err);
      throw err;
    }
  }

  async updateOrgUser(id, userData) {
    const { password, ...rest } = userData;

    rest.organization_id = rest.organization_id ? Number(rest.organization_id) : undefined;
    rest.institution_id = rest.institution_id ? Number(rest.institution_id) : undefined;

    const updateData = { ...rest };

    // If it's a teacher and grades are NOT provided, we might want to preserve existing ones
    // but typically if they are editing, they send the current state.
    // However, if grades is undefined, TypeORM merge will ignore it.

    // Clean up virtual fields that shouldn't go to DB
    delete updateData.managedPrincipals;
    delete updateData.course_id;

    if (password) {
      const crypto = require('crypto');
      const shaPassword = crypto
        .createHash('sha256')
        .update(password)
        .digest('hex');
      updateData.passwordHash = await hashPassword(shaPassword);
    }

    try {
      // console.log(`📝 Updating OrgUser ${id}:`, JSON.stringify(updateData));
      if (updateData.organization_id) updateData.organization = { id: updateData.organization_id };
      if (updateData.institution_id) updateData.institution = { id: updateData.institution_id };
      if (updateData.subgroup_id) updateData.subGroup = { id: Number(updateData.subgroup_id) };
      const updatedUser = await orgUserRepository.update(id, updateData);

      // Handle hierarchy mapping - Store principal IDs on the Superintendent record
      if (userData.role === 'super' && Array.isArray(userData.managedPrincipals)) {
        const { AppDataSource } = require('../../../config/db');
        const repo = AppDataSource.getRepository('OrgUser');
        await repo.update(id, { managed_principals: userData.managedPrincipals });
      }

      // Handle course enrollment if provided
      if (userData.course_id) {
        await enrollmentService.enrollUser(id, Number(userData.course_id), null, 'assigned');
      }
      if (Array.isArray(userData.course_ids)) {
        for (const cid of userData.course_ids) {
          if (cid) await enrollmentService.enrollUser(id, Number(cid), null, 'assigned');
        }
      }

      return updatedUser;
    } catch (err) {
      console.error('❌ DB Update Error:', err);
      throw err;
    }
  }

  async getOrgUserById(id) {
    return orgUserRepository.findById(id);
  }

  async removeOrgUser(id) {
    return orgUserRepository.delete(id);
  }

  async getStaffByInstitution(instId) {
    return orgUserRepository.findByInstitution(instId);
  }

  async getCountsByOrganization(orgId) {
    const users = await orgUserRepository.findByOrganization(orgId);
    const counts = {};

    users.forEach(u => {
      const instId = u.institution?.id || u.institution_id;
      if (!counts[instId]) {
        counts[instId] = {
          principal: 0,
          teacher: 0,
          student: 0,
          sr_super: 0,
          super: 0,
          total: 0,
          gradeCounts: {}, // current
          byYear: {} // year-wise breakdown
        };
      }

      const role = u.role;
      counts[instId][role] = (counts[instId][role] || 0) + 1;

      if (role === 'student' && u.grade) {
        const year = u.academicYear || 'Unknown';
        if (!counts[instId].byYear[year]) {
          counts[instId].byYear[year] = { total: 0, grades: {} };
        }
        counts[instId].byYear[year].total++;
        counts[instId].byYear[year].grades[u.grade] = (counts[instId].byYear[year].grades[u.grade] || 0) + 1;

        // Keep legacy gradeCounts for the latest year for compatibility or current view
        counts[instId].gradeCounts[u.grade] = (counts[instId].gradeCounts[u.grade] || 0) + 1;
      }

      counts[instId].total++;
    });

    return counts;
  }

  async assignCourseToGrades(orgId, courseId, grades, institutionId, enrolledBy, expiresAt = null) {
    console.log(`🚀 Assigning course ${courseId} to grades ${grades} in org ${orgId} (Expires: ${expiresAt})...`);
    const { AppDataSource } = require('../../../config/db');
    const orgUserRepo = AppDataSource.getRepository('OrgUser');
    const enrollmentRepo = AppDataSource.getRepository('Enrollment');
    const { In } = require('typeorm');

    try {
      // 1. Find target users
      const where = {
        organization: { id: Number(orgId) },
        role: In(['student', 'teacher', 'principal', 'super', 'sr_super'])
      };
      if (institutionId) where.institution = { id: Number(institutionId) };

      const users = await orgUserRepo.find({ where });
      
      const usersToEnroll = users.filter(u => {
        if (u.role === 'student') return grades.includes(u.grade);
        if (u.role === 'teacher') {
          const teacherGrades = Array.isArray(u.grades) ? u.grades : [];
          return grades.some(g => teacherGrades.includes(g));
        }
        return true; // Admins/Principals get enrolled regardless of grades
      });

      // 1. Find existing enrollments for these users and this course to avoid duplicates
      const existingEnrollments = await enrollmentRepo.find({
        where: {
          user: { id: In(usersToEnroll.map(u => u.id)) },
          course: { course_id: Number(courseId) }
        },
        relations: ['user']
      });

      const existingMap = new Map(existingEnrollments.map(e => [e.user.id, e]));

      const enrollmentsToSave = usersToEnroll.map(user => {
        const existing = existingMap.get(user.id);
        if (existing) {
          // If exists, just ensure it is active
          return { ...existing, status: 'active' };
        }
        // If not, create new
        return {
          user: { id: user.id },
          course: { course_id: Number(courseId) },
          status: 'active',
          type: 'assigned',
          enrolledBy: enrolledBy ? { id: enrolledBy } : null
        };
      });

      if (enrollmentsToSave.length > 0) {
        await enrollmentRepo.save(enrollmentsToSave);
      }

      // 2. ALSO ensure the institution has this course in its many-to-many list (Separate Assignment)
      if (institutionId) {
        console.log(`🔗 Linking course ${courseId} to institution ${institutionId}`);
        // Format date for MySQL DATETIME (YYYY-MM-DD HH:MM:SS)
        const formattedDate = expiresAt ? expiresAt.replace('T', ' ').split('.')[0] : null;

        await AppDataSource.query(
          `INSERT INTO institution_courses (institution_id, course_id, status, expires_at) 
           VALUES (?, ?, 'active', ?)
           ON DUPLICATE KEY UPDATE status = 'active', expires_at = VALUES(expires_at)`,
          [Number(institutionId), Number(courseId), formattedDate]
        );
      }

      return { success: true, count: enrollmentsToSave.length };
    } catch (err) {
      console.error('❌ Error in assignCourseToGrades:', err);
      throw err;
    }
  }
}

module.exports = new OrgUserService();

const orgUserService = require('./orgUser.service');
const response = require('../../../utils/response');

class OrgUserController {
  async create(req, res) {
    try {
      const newUser = await orgUserService.createOrgUser(req.body);
      const { passwordHash, ...userWithoutPassword } = newUser;
      return response.success(res, userWithoutPassword, 'Organization user created successfully', 201);
    } catch (err) {
      return response.error(res, err.message, 400);
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = await orgUserService.getOrgUserById(parseInt(id));
      if (!user) return response.error(res, 'User not found', 404);
      const { passwordHash, ...userWithoutPassword } = user;
      return response.success(res, userWithoutPassword);
    } catch (err) {
      return response.error(res, err.message);
    }
  }

  async getByInstitution(req, res) {
    try {
      const { instId } = req.params;
      const staff = await orgUserService.getStaffByInstitution(parseInt(instId));
      return response.success(res, staff);
    } catch (err) {
      return response.error(res, err.message);
    }
  }

  async getCountsByOrganization(req, res) {
    try {
      const { orgId } = req.params;
      const counts = await orgUserService.getCountsByOrganization(parseInt(orgId));
      return response.success(res, counts);
    } catch (err) {
      return response.error(res, err.message);
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const updatedUser = await orgUserService.updateOrgUser(parseInt(id), req.body);
      const { passwordHash, ...userWithoutPassword } = updatedUser;
      return response.success(res, userWithoutPassword, 'User updated successfully');
    } catch (err) {
      return response.error(res, err.message);
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      await orgUserService.removeOrgUser(parseInt(id));
      return response.success(res, null, 'User removed successfully');
    } catch (err) {
      return response.error(res, err.message);
    }
  }

  async bulkCourseAssignment(req, res) {
    try {
      const { organization_id, course_id, grades, institution_id, expiresAt } = req.body;
      const result = await orgUserService.assignCourseToGrades(organization_id, course_id, grades, institution_id, req.user?.id, expiresAt);
      return response.success(res, result, 'Courses assigned to grades successfully');
    } catch (err) {
      return response.error(res, err.message);
    }
  }
}

module.exports = new OrgUserController();

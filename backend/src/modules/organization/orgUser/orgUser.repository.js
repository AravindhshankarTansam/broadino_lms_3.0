const { AppDataSource } = require('../../../config/db');

class OrgUserRepository {
  get repo() { return AppDataSource.getRepository('OrgUser'); }

  async create(userData) {
    const user = this.repo.create(userData);
    return this.repo.save(user);
  }

  async findById(id) {
    return this.repo.findOne({
      where: { id },
      relations: ['institution', 'organization', 'enrollments', 'enrollments.course', 'subGroup']
    });
  }

  async findByInstitution(institutionId) {
    return this.repo.find({ 
      where: { institution: { id: institutionId } },
      relations: ['institution', 'organization', 'enrollments', 'enrollments.course', 'subGroup']
    });
  }
  
  async findByOrganization(organizationId) {
    return this.repo.find({ 
      where: { organization: { id: organizationId } },
      relations: ['institution', 'organization', 'enrollments', 'enrollments.course', 'subGroup']
    });
  }

  async update(id, userData) {
    const user = await this.repo.findOneBy({ id });
    if (!user) throw new Error('User not found');
    this.repo.merge(user, userData);
    return this.repo.save(user);
  }

  async delete(id) {
    return this.repo.delete(id);
  }
}

module.exports = new OrgUserRepository();

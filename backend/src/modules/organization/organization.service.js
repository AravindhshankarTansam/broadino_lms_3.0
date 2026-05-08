const { AppDataSource } = require('../../config/db');

class OrganizationService {
  constructor() {
    this.orgRepo = AppDataSource.getRepository('Organization');
    this.instRepo = AppDataSource.getRepository('Institution');
  }

  async getAllOrganizations() {
    const orgs = await this.orgRepo.find({
      relations: ['institutions'],
    });

    // Manually fetch courses for each institution to avoid TypeORM metadata crashes
    for (const org of orgs) {
      if (org.institutions) {
        for (const inst of org.institutions) {
          inst.courses = await AppDataSource.query(
            `SELECT c.course_id, c.course_name, ic.status, ic.expires_at 
             FROM courses c 
             JOIN institution_courses ic ON c.course_id = ic.course_id 
             WHERE ic.institution_id = ?`,
            [inst.id]
          );
        }
      }
    }

    return orgs;
  }

  async createOrganization(data) {
    const org = this.orgRepo.create(data);
    return await this.orgRepo.save(org);
  }

  async getOrganizationById(id) {
    const org = await this.orgRepo.findOne({
      where: { id },
      relations: ['institutions'],
    });

    if (org && org.institutions) {
      for (const inst of org.institutions) {
        inst.courses = await AppDataSource.query(
          `SELECT c.course_id, c.course_name, ic.status, ic.expires_at 
           FROM courses c 
           JOIN institution_courses ic ON c.course_id = ic.course_id 
           WHERE ic.institution_id = ?`,
          [inst.id]
        );
      }
    }

    return org;
  }

  async updateOrganization(id, data) {
    await this.orgRepo.update(id, data);
    return await this.getOrganizationById(id);
  }

  async deleteOrganization(id) {
    return await this.orgRepo.delete(id);
  }

  // Institutions
  async createInstitution(orgId, data) {
    const org = await this.orgRepo.findOneBy({ id: orgId });
    if (!org) throw new Error('Organization not found');

    const inst = this.instRepo.create({
      ...data,
      organization: org,
    });
    return await this.instRepo.save(inst);
  }

  async updateInstitution(id, data) {
    await this.instRepo.update(id, data);
    return await this.instRepo.findOneBy({ id });
  }

  async deleteInstitution(id) {
    return await this.instRepo.delete(id);
  }

  // Course Licenses
  async updateInstitutionCourseLicense(institutionId, courseId, status, expiresAt) {
    // Check if the link exists
    const existing = await AppDataSource.query(
      'SELECT * FROM institution_courses WHERE institution_id = ? AND course_id = ?',
      [institutionId, courseId]
    );

    if (existing.length === 0) {
      throw new Error('Course is not assigned to this institution');
    }

    // Format date for MySQL DATETIME (YYYY-MM-DD HH:MM:SS)
    const formattedDate = expiresAt ? expiresAt.replace('T', ' ').split('.')[0] : null;

    // Update status and expires_at
    await AppDataSource.query(
      'UPDATE institution_courses SET status = ?, expires_at = ? WHERE institution_id = ? AND course_id = ?',
      [status, formattedDate, institutionId, courseId]
    );

    return { message: 'License updated successfully' };
  }
}

module.exports = new OrganizationService();

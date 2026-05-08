const organizationService = require('./organization.service');

class OrganizationController {
  async getAll(req, res) {
    try {
      const orgs = await organizationService.getAllOrganizations();
      res.json(orgs);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async create(req, res) {
    try {
      const org = await organizationService.createOrganization(req.body);
      res.status(201).json(org);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getById(req, res) {
    try {
      const org = await organizationService.getOrganizationById(req.params.id);
      if (!org) return res.status(404).json({ message: 'Organization not found' });
      res.json(org);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async update(req, res) {
    try {
      const org = await organizationService.updateOrganization(req.params.id, req.body);
      res.json(org);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async delete(req, res) {
    try {
      await organizationService.deleteOrganization(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Institutions
  async createInstitution(req, res) {
    try {
      const inst = await organizationService.createInstitution(req.params.orgId, req.body);
      res.status(201).json(inst);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateInstitution(req, res) {
    try {
      const inst = await organizationService.updateInstitution(req.params.id, req.body);
      res.json(inst);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteInstitution(req, res) {
    try {
      await organizationService.deleteInstitution(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // Course Licenses
  async updateInstitutionCourseLicense(req, res) {
    try {
      const { instId, courseId } = req.params;
      const { status, expiresAt } = req.body;
      const result = await organizationService.updateInstitutionCourseLicense(instId, courseId, status, expiresAt);
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new OrganizationController();

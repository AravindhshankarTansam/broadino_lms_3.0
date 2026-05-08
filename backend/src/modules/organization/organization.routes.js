const express = require('express');
const router = express.Router();
const organizationController = require('./organization.controller');
const orgUserController = require('./orgUser/orgUser.controller');
const auth = require('../../middleware/auth.middleware');

router.use(auth);

// Organizations
router.get('/', organizationController.getAll);
router.post('/', organizationController.create);
router.get('/:id', organizationController.getById);
router.put('/:id', organizationController.update);
router.delete('/:id', organizationController.delete);

// Institutions
router.post('/:orgId/institutions', organizationController.createInstitution);
router.put('/institutions/:id', organizationController.updateInstitution);
router.delete('/institutions/:id', organizationController.deleteInstitution);
router.put('/institutions/:instId/courses/:courseId/license', organizationController.updateInstitutionCourseLicense);

// Org Users (Staff/Students)
router.post('/users', orgUserController.create);
router.get('/institutions/:instId/users', orgUserController.getByInstitution);
router.get('/:orgId/users/counts', orgUserController.getCountsByOrganization);
router.get('/users/:id', orgUserController.getById);
router.put('/users/:id', orgUserController.update);
router.delete('/users/:id', orgUserController.delete);
router.post('/users/bulk-course-assignment', orgUserController.bulkCourseAssignment);

module.exports = router;

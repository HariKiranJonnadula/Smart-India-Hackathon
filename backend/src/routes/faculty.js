const express = require('express');
const auth = require('../middleware/auth');
const { facultyValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');
const facultyController = require('../controllers/facultyController');

const router = express.Router();

// Basic CRUD operations
router.get('/', auth(['admin', 'faculty', 'student']), facultyController.getFaculty);
router.get('/:id', auth(['admin', 'faculty', 'student']), facultyController.getFacultyById);
router.post('/', auth('admin'), facultyValidation, handleValidation, facultyController.createFaculty);
router.put('/:id', auth(['admin', 'faculty']), facultyValidation, handleValidation, facultyController.updateFaculty);
router.delete('/:id', auth('admin'), facultyController.deleteFaculty);

// Specialized routes
router.get('/department/:department', auth(['admin', 'faculty', 'student']), facultyController.getFacultyByDepartment);
router.get('/subject/:subject', auth(['admin', 'faculty', 'student']), facultyController.getFacultyBySubject);
router.get('/multidisciplinary/list', auth(['admin', 'faculty', 'student']), facultyController.getMultidisciplinaryFaculty);
router.get('/workload/analysis', auth(['admin', 'faculty']), facultyController.getFacultyWorkload);
router.get('/statistics/overview', auth(['admin', 'faculty']), facultyController.getFacultyStatistics);
router.get('/search/advanced', auth(['admin', 'faculty', 'student']), facultyController.searchFaculty);

// Faculty-specific operations
router.put('/:id/availability', auth(['admin', 'faculty']), facultyController.updateAvailability);

module.exports = router;

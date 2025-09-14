const express = require('express');
const auth = require('../middleware/auth');
const { courseValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');
const courseController = require('../controllers/courseController');

const router = express.Router();

// Basic CRUD operations
router.get('/', auth(['admin', 'faculty', 'student']), courseController.getCourses);
router.get('/:id', auth(['admin', 'faculty', 'student']), courseController.getCourseById);
router.post('/', auth('admin'), courseValidation, handleValidation, courseController.createCourse);
router.put('/:id', auth('admin'), courseValidation, handleValidation, courseController.updateCourse);
router.delete('/:id', auth('admin'), courseController.deleteCourse);

// Specialized routes
router.get('/department/:department', auth(['admin', 'faculty', 'student']), courseController.getCoursesByDepartment);
router.get('/electives/list', auth(['admin', 'faculty', 'student']), courseController.getElectiveCourses);
router.get('/skill-based/list', auth(['admin', 'faculty', 'student']), courseController.getSkillBasedCourses);
router.get('/multidisciplinary/list', auth(['admin', 'faculty', 'student']), courseController.getMultidisciplinaryCourses);
router.get('/multidisciplinary/statistics', auth(['admin', 'faculty']), courseController.getMultidisciplinaryStatistics);
router.get('/statistics/overview', auth(['admin', 'faculty']), courseController.getCourseStatistics);

module.exports = router;

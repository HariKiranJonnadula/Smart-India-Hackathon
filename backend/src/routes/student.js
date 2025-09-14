const express = require('express');
const auth = require('../middleware/auth');
const studentController = require('../controllers/studentController');
const { userValidation, studentElectiveValidation, multidisciplinaryValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');

const router = express.Router();

// Get all students (admin only)
router.get('/', auth('admin'), studentController.getAllStudents);

// Get student by ID
router.get('/:id', auth(['admin', 'student']), studentController.getStudentById);

// Create new student (admin only)
router.post('/', auth('admin'), userValidation, handleValidation, studentController.createStudent);

// Update student
router.put('/:id', auth(['admin', 'student']), studentController.updateStudent);

// Delete student (admin only)
router.delete('/:id', auth('admin'), studentController.deleteStudent);

// Enroll student in courses
router.post('/:id/enroll', auth(['admin', 'student']), studentController.enrollCourses);

// Get student timetable
router.get('/:id/timetable', auth(['admin', 'student']), studentController.getStudentTimetable);

// Get available electives for a student
router.get('/electives', auth('student'), studentController.getAvailableElectives);

// Student selects electives
router.post('/electives/select', auth('student'), studentElectiveValidation, handleValidation, studentController.selectElectives);

// Get available multidisciplinary courses for a student
router.get('/multidisciplinary', auth('student'), studentController.getAvailableMultidisciplinaryCourses);

// Student selects multidisciplinary courses
router.post('/multidisciplinary/select', auth('student'), multidisciplinaryValidation, handleValidation, studentController.selectMultidisciplinaryCourse);

module.exports = router;

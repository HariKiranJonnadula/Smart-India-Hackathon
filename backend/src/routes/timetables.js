const express = require('express');
const auth = require('../middleware/auth');
const timetableController = require('../controllers/timetableController');
const { timetableValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');

const router = express.Router();

// Get all timetables (admin only)
router.get('/', auth('admin'), timetableController.getAllTimetables);

// Get timetable by ID
router.get('/:id', auth(), timetableController.getTimetableById);

// Get timetable for a user/faculty
router.get('/owner/:ownerId', auth(), timetableController.getTimetableByOwner);

// Create timetable entry (admin only)
router.post('/', auth('admin'), timetableValidation, handleValidation, timetableController.createTimetableEntry);

// Update timetable entry (admin only)
router.put('/:id', auth('admin'), timetableValidation, handleValidation, timetableController.updateTimetableEntry);

// Delete timetable entry (admin only)
router.delete('/:id', auth('admin'), timetableController.deleteTimetableEntry);

// Generate timetable using AI (admin only)
router.post('/generate', auth('admin'), timetableController.generateTimetable);

module.exports = router;

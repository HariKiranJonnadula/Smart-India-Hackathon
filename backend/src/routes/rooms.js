const express = require('express');
const auth = require('../middleware/auth');
const { roomValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');
const roomController = require('../controllers/roomController');

const router = express.Router();

// Basic CRUD operations
router.get('/', auth(['admin', 'faculty', 'student']), roomController.getRooms);
router.get('/:id', auth(['admin', 'faculty', 'student']), roomController.getRoomById);
router.post('/', auth('admin'), roomValidation, handleValidation, roomController.createRoom);
router.put('/:id', auth('admin'), roomValidation, handleValidation, roomController.updateRoom);
router.delete('/:id', auth('admin'), roomController.deleteRoom);

// Specialized routes
router.get('/type/:type', auth(['admin', 'faculty', 'student']), roomController.getRoomsByType);
router.get('/department/:department', auth(['admin', 'faculty', 'student']), roomController.getRoomsByDepartment);
router.get('/available/search', auth(['admin', 'faculty', 'student']), roomController.getAvailableRooms);
router.get('/utilization/analysis', auth(['admin', 'faculty']), roomController.getRoomUtilization);
router.get('/statistics/overview', auth(['admin', 'faculty']), roomController.getRoomStatistics);
router.get('/search/advanced', auth(['admin', 'faculty', 'student']), roomController.searchRooms);

// Room management operations
router.put('/:id/status', auth('admin'), roomController.updateRoomStatus);

module.exports = router;

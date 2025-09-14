const express = require('express');
const { userValidation } = require('../middleware/validators');
const handleValidation = require('../middleware/handleValidation');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/register', userValidation, handleValidation, authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;

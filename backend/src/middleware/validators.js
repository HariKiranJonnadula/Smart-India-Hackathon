const { body } = require('express-validator');

const userValidation = [
  body('name').isString().notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['admin', 'faculty', 'student'])
];

const courseValidation = [
  body('courseCode').isString().notEmpty(),
  body('title').isString().notEmpty(),
  body('credits').isInt({ min: 1, max: 10 }),
  body('elective').isBoolean().optional(),
  body('mandatory').isBoolean().optional()
];

const facultyValidation = [
  body('name').isString().notEmpty(),
  body('department').isString().notEmpty(),
];

const roomValidation = [
  body('roomNumber').isString().notEmpty(),
  body('capacity').isInt({ min: 1 }),
  body('type').isString().notEmpty()
];

const timetableValidation = [
  body('courseId').isMongoId().notEmpty(),
  body('roomId').isMongoId().notEmpty(),
  body('facultyId').isMongoId().notEmpty(),
  body('day').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
  body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('ownerId').isMongoId().optional()
];

const studentElectiveValidation = [
  body('courseId').isMongoId().notEmpty(),
  body('studentId').isMongoId().optional()
];

const multidisciplinaryValidation = [
  body('courseId').isMongoId().notEmpty(),
  body('studentId').isMongoId().optional()
];

module.exports = {
  userValidation,
  courseValidation,
  facultyValidation,
  roomValidation,
  timetableValidation,
  studentElectiveValidation,
  multidisciplinaryValidation
};

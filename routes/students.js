const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const studentController = require('../controllers/StudentController');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

router.get('/', studentController.getAllStudents);

router.get('/:id',
  [param('id').isMongoId().withMessage('Invalid student ID')],
  checkValidation,
  studentController.getStudentById
);

router.post('/',
  authenticateToken,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('studentId').notEmpty().withMessage('Student ID is required')
  ],
  checkValidation,
  studentController.createStudent
);

module.exports = router;
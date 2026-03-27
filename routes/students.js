const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const Student = require('../models/Student');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a specific student
router.get('/:id',
  [param('id').isMongoId().withMessage('Invalid student ID')],
  checkValidation,
  async (req, res) => {
    try {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ message: 'Student not found' });
      res.json(student);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Create a new student
router.post('/',
  authenticateToken,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('studentId').notEmpty().withMessage('Student ID is required')
  ],
  checkValidation,
  async (req, res) => {
    try {
      const existing = await Student.findOne({
        $or: [{ email: req.body.email }, { studentId: req.body.studentId }]
      });
      if (existing) {
        return res.status(400).json({ message: 'Student email or studentId already exists' });
      }

      const student = new Student({
        name: req.body.name,
        email: req.body.email,
        studentId: req.body.studentId
      });

      const newStudent = await student.save();
      res.status(201).json(newStudent);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

module.exports = router;
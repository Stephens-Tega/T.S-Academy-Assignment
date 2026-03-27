const Student = require('../models/Student');

class StudentController {
  async getAllStudents(req, res) {
    try {
      const students = await Student.find();
      res.json(students);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async getStudentById(req, res) {
    try {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ message: 'Student not found' });
      res.json(student);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async createStudent(req, res) {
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
}

module.exports = new StudentController();

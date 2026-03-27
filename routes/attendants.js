const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const LibraryAttendant = require('../models/LibraryAttendant');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

// Get all attendants
router.get('/', async (req, res) => {
  try {
    const attendants = await LibraryAttendant.find();
    res.json(attendants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new attendant
router.post('/',
  authenticateToken,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('staffId').notEmpty().withMessage('Staff ID is required')
  ],
  checkValidation,
  async (req, res) => {
    try {
      const existing = await LibraryAttendant.findOne({ staffId: req.body.staffId });
      if (existing) {
        return res.status(400).json({ message: 'Library attendant staffId already exists' });
      }

      const attendant = new LibraryAttendant({
        name: req.body.name,
        staffId: req.body.staffId
      });

      const newAttendant = await attendant.save();
      res.status(201).json(newAttendant);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

module.exports = router;
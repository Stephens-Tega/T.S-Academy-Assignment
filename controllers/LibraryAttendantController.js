const LibraryAttendant = require('../models/LibraryAttendant');

class LibraryAttendantController {
  async getAllAttendants(req, res) {
    try {
      const attendants = await LibraryAttendant.find();
      res.json(attendants);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async createAttendant(req, res) {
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
}

module.exports = new LibraryAttendantController();

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const attendantController = require('../controllers/LibraryAttendantController');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

router.get('/', attendantController.getAllAttendants);

router.post('/',
  authenticateToken,
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('staffId').notEmpty().withMessage('Staff ID is required')
  ],
  checkValidation,
  attendantController.createAttendant
);

module.exports = router;
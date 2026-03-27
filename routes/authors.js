const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const authorController = require('../controllers/AuthorController');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

router.get('/', authorController.getAllAuthors);

router.get('/:id',
  [param('id').isMongoId().withMessage('Invalid author ID')],
  checkValidation,
  authorController.getAuthorById
);

router.post('/',
  authenticateToken,
  [body('name').notEmpty().withMessage('Name is required')],
  checkValidation,
  authorController.createAuthor
);

router.put('/:id',
  authenticateToken,
  [
    param('id').isMongoId().withMessage('Invalid author ID'),
    body('name').optional().notEmpty().withMessage('Name must not be empty')
  ],
  checkValidation,
  authorController.updateAuthor
);

router.delete('/:id',
  authenticateToken,
  [param('id').isMongoId().withMessage('Invalid author ID')],
  checkValidation,
  authorController.deleteAuthor
);

module.exports = router;
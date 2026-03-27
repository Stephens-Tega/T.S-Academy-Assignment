const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const bookController = require('../controllers/BookController');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

router.get('/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
    query('limit').optional().isInt({ min: 1 }).withMessage('limit must be a positive integer')
  ],
  checkValidation,
  bookController.getAllBooks
);

router.get('/overdue', bookController.getOverdueBooks);

router.get('/:id',
  [param('id').isMongoId().withMessage('Invalid book ID')],
  checkValidation,
  bookController.getBookById
);

router.post('/',
  authenticateToken,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('isbn').notEmpty().withMessage('ISBN is required'),
    body('authors').isArray({ min: 1 }).withMessage('Authors must be an array of IDs')
  ],
  checkValidation,
  bookController.createBook
);

router.put('/:id',
  authenticateToken,
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    body('title').optional().notEmpty().withMessage('Title must not be empty'),
    body('isbn').optional().notEmpty().withMessage('ISBN must not be empty'),
    body('authors').optional().isArray().withMessage('Authors must be an array')
  ],
  checkValidation,
  bookController.updateBook
);

router.delete('/:id',
  authenticateToken,
  [param('id').isMongoId().withMessage('Invalid book ID')],
  checkValidation,
  bookController.deleteBook
);

router.post('/:id/borrow',
  authenticateToken,
  [
    param('id').isMongoId().withMessage('Invalid book ID'),
    body('studentId').isMongoId().withMessage('Invalid student ID'),
    body('attendantId').isMongoId().withMessage('Invalid attendant ID'),
    body('returnDate').isISO8601().withMessage('Invalid return date')
  ],
  checkValidation,
  bookController.borrowBook
);

router.post('/:id/return',
  authenticateToken,
  [param('id').isMongoId().withMessage('Invalid book ID')],
  checkValidation,
  bookController.returnBook
);

module.exports = router;
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const Author = require('../models/Author');
const authenticateToken = require('../middleware/auth');
const { checkValidation } = require('../middleware/validators');

// Get all authors

router.get('/', async (req, res) => {
  try {
    const authors = await Author.find();
    res.json(authors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a specific author

router.get('/:id',
  [param('id').isMongoId().withMessage('Invalid author ID')],
  checkValidation,
  async (req, res) => {
    try {
      const author = await Author.findById(req.params.id);
      if (!author) return res.status(404).json({ message: 'Author not found' });
      res.json(author);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// Create a new author
router.post('/',
  authenticateToken,
  [body('name').notEmpty().withMessage('Name is required')],
  checkValidation,
  async (req, res) => {
    try {
      const author = new Author({
        name: req.body.name,
        bio: req.body.bio
      });
      const newAuthor = await author.save();
      res.status(201).json(newAuthor);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Update an author
router.put('/:id',
  authenticateToken,
  [
    param('id').isMongoId().withMessage('Invalid author ID'),
    body('name').optional().notEmpty().withMessage('Name must not be empty')
  ],
  checkValidation,
  async (req, res) => {
    try {
      const author = await Author.findById(req.params.id);
      if (!author) return res.status(404).json({ message: 'Author not found' });

      if (req.body.name) author.name = req.body.name;
      if (req.body.bio) author.bio = req.body.bio;

      const updatedAuthor = await author.save();
      res.json(updatedAuthor);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Delete an author
router.delete('/:id',
  authenticateToken,
  [param('id').isMongoId().withMessage('Invalid author ID')],
  checkValidation,
  async (req, res) => {
    try {
      const author = await Author.findById(req.params.id);
      if (!author) return res.status(404).json({ message: 'Author not found' });

      await author.remove();
      res.json({ message: 'Author deleted' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
const Author = require('../models/Author');

class AuthorController {
  async getAllAuthors(req, res) {
    try {
      const authors = await Author.find();
      res.json(authors);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async getAuthorById(req, res) {
    try {
      const author = await Author.findById(req.params.id);
      if (!author) return res.status(404).json({ message: 'Author not found' });
      res.json(author);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async createAuthor(req, res) {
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

  async updateAuthor(req, res) {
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

  async deleteAuthor(req, res) {
    try {
      const author = await Author.findById(req.params.id);
      if (!author) return res.status(404).json({ message: 'Author not found' });

      await author.remove();
      res.json({ message: 'Author deleted' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
}

module.exports = new AuthorController();

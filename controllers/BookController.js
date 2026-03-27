const Book = require('../models/Book');
const Author = require('../models/Author');
const Student = require('../models/Student');
const LibraryAttendant = require('../models/LibraryAttendant');

class BookController {
  async getAllBooks(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search;

      const filter = {};
      if (search) {
        const term = new RegExp(search, 'i');

        const matchingAuthors = await Author.find({ name: term }).select('_id');
        const authorIds = matchingAuthors.map(a => a._id);

        filter.$or = [
          { title: term },
          { isbn: term },
          { authors: { $in: authorIds } }
        ];
      }

      const total = await Book.countDocuments(filter);
      const books = await Book.find(filter)
        .populate('authors')
        .skip((page - 1) * limit)
        .limit(limit);

      res.json({
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        data: books
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async getBookById(req, res) {
    try {
      const book = await Book.findById(req.params.id).populate('authors');
      if (!book) return res.status(404).json({ message: 'Book not found' });

      if (book.status === 'OUT') {
        await book.populate('borrowedBy');
        await book.populate('issuedBy');
      }

      res.json(book);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async createBook(req, res) {
    try {
      const existing = await Book.findOne({ isbn: req.body.isbn });
      if (existing) {
        return res.status(400).json({ message: 'ISBN already exists' });
      }

      const book = new Book({
        title: req.body.title,
        isbn: req.body.isbn,
        authors: req.body.authors
      });

      const newBook = await book.save();
      res.status(201).json(newBook);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  async updateBook(req, res) {
    try {
      const book = await Book.findById(req.params.id);
      if (!book) return res.status(404).json({ message: 'Book not found' });

      if (req.body.isbn && req.body.isbn !== book.isbn) {
        const existing = await Book.findOne({ isbn: req.body.isbn });
        if (existing) {
          return res.status(400).json({ message: 'ISBN already exists' });
        }
      }

      if (req.body.title) book.title = req.body.title;
      if (req.body.isbn) book.isbn = req.body.isbn;
      if (req.body.authors) book.authors = req.body.authors;

      const updatedBook = await book.save();
      res.json(updatedBook);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  async deleteBook(req, res) {
    try {
      const book = await Book.findById(req.params.id);
      if (!book) return res.status(404).json({ message: 'Book not found' });

      await book.remove();
      res.json({ message: 'Book deleted' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async borrowBook(req, res) {
    try {
      const { studentId, attendantId, returnDate } = req.body;

      const book = await Book.findById(req.params.id);
      const student = await Student.findById(studentId);
      const attendant = await LibraryAttendant.findById(attendantId);

      if (!book) return res.status(404).json({ message: 'Book not found' });
      if (!student) return res.status(404).json({ message: 'Student not found' });
      if (!attendant) return res.status(404).json({ message: 'Library Attendant not found' });
      if (book.status !== 'IN') return res.status(400).json({ message: 'Book is not available' });

      book.status = 'OUT';
      book.borrowedBy = studentId;
      book.issuedBy = attendantId;
      book.returnDate = new Date(returnDate);

      await book.save();
      res.json({ message: 'Book borrowed successfully' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async returnBook(req, res) {
    try {
      const book = await Book.findById(req.params.id);

      if (!book) return res.status(404).json({ message: 'Book not found' });
      if (book.status !== 'OUT') return res.status(400).json({ message: 'Book is not borrowed' });

      book.status = 'IN';
      book.borrowedBy = null;
      book.issuedBy = null;
      book.returnDate = null;

      await book.save();
      res.json({ message: 'Book returned successfully' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async getOverdueBooks(req, res) {
    try {
      const now = new Date();
      const overdueBooks = await Book.find({
        status: 'OUT',
        returnDate: { $lt: now }
      })
        .populate('authors')
        .populate('borrowedBy')
        .populate('issuedBy');

      res.json(overdueBooks);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
}

module.exports = new BookController();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school-library', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to School Library Management API' });
});

const authRouter = require('./routes/auth');
app.use('/auth', authRouter);

const authorsRouter = require('./routes/authors');
app.use('/authors', authorsRouter);

const booksRouter = require('./routes/books');
app.use('/books', booksRouter);

const studentsRouter = require('./routes/students');
app.use('/students', studentsRouter);

const attendantsRouter = require('./routes/attendants');
app.use('/attendants', attendantsRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
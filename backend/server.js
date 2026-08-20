require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Task 3: Custom requestLogger middleware
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.originalUrl} [${timestamp}]`);
  next();
};
app.use(requestLogger);

// In-memory data arrays for Task 3
let books = [
  { _id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', available: true },
  { _id: '2', title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', available: false },
  { _id: '3', title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', available: true },
];

let borrowings = [];

// --- API Endpoints ---

// GET /api/v1/books
app.get('/api/v1/books', (req, res, next) => {
  try {
    res.status(200).json(books);
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/borrowings
app.get('/api/v1/borrowings', (req, res, next) => {
  try {
    res.status(200).json(borrowings);
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/borrowings
app.post('/api/v1/borrowings', (req, res, next) => {
  try {
    const { memberName, bookTitle, borrowDate, returnDate } = req.body;
    
    if (!memberName || !bookTitle) {
      return res.status(400).json({ error: 'memberName and bookTitle are required' });
    }

    const newBorrowing = {
      _id: Date.now().toString(),
      memberName,
      bookTitle,
      borrowDate,
      returnDate,
      status: 'borrowed'
    };
    
    borrowings.push(newBorrowing);
    res.status(201).json(newBorrowing);
  } catch (error) {
    next(error);
  }
});

// Task 5: MongoDB Operation and Validation Demonstration
// Endpoint to trigger a validation failure for demonstration
app.post('/api/v1/demo-validation', async (req, res, next) => {
  try {
    const Book = require('./models/Book');
    // Attempting to save a book without a title and author (required fields)
    const invalidBook = new Book({ category: 'Test' }); 
    await invalidBook.save();
    res.status(201).json(invalidBook);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation Failed',
        details: error.errors
      });
    }
    next(error);
  }
});

// Task 3: Global error-handling middleware (must be the last middleware)
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

// Connect to MongoDB then start server
if (process.env.MONGO_URI && process.env.MONGO_URI !== 'mongodb+srv://<username>:<password>@cluster0.mongodb.net/libraryDB?retryWrites=true&w=majority') {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('Connected to MongoDB Atlas');
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err);
    });
} else {
  console.warn('No valid MONGO_URI provided in .env, starting server without DB for in-memory routes');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

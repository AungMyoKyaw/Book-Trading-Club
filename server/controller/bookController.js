/**
 * Book Controller
 * Handles book search and user book collection operations
 */

const books = require('google-books-search');

const Book = require('../model/book');
const UserBook = require('../model/userBook');

// Search books using Google Books API
function search(req, res) {
  const searchKeyWord = req.query.keyword;

  if (!searchKeyWord) {
    return res.status(400).json({ error: 'Search keyword is required' });
  }

  const field = req.query.field || 'title';
  const offset = parseInt(req.query.offset, 10) || 0;
  const limit = Math.min(parseInt(req.query.limit, 10) || 24, 40); // Cap at 40

  const options = {
    key: process.env.API_KEY,
    field: field,
    offset: offset,
    limit: limit,
    type: 'books',
    order: 'relevance',
    lang: 'en'
  };

  books.search(searchKeyWord, options, (err, result) => {
    if (!err) {
      res.json(result);
    } else {
      console.error('Book search error:', err.message);
      res.status(500).json({ error: 'Failed to search books' });
    }
  });
}

// Add a book to user's collection
function addUserBook(req, res) {
  const userID = req.user._id;

  if (!req.body.id) {
    return res.status(400).json({ error: 'Book ID is required' });
  }

  const newBook = new Book(req.body);
  let newBookId;

  Book.findOne({ id: req.body.id })
    .then(book => {
      if (book) {
        // Book already exists in database
        return book;
      } else {
        // Create new book
        return newBook.save();
      }
    })
    .then(savedBook => {
      newBookId = savedBook._id;
      return UserBook.findOne({ bookId: newBookId, userId: userID });
    })
    .then(userbook => {
      if (!userbook) {
        const newUserBook = new UserBook({
          userId: userID,
          bookId: newBookId
        });
        return newUserBook.save();
      } else {
        res.status(202).json(userbook);
        return null; // Stop chain
      }
    })
    .then(newUserBook => {
      if (newUserBook) {
        res.status(200).json(newUserBook);
      }
    })
    .catch(err => {
      console.error('Add user book error:', err.message);
      res.status(500).json({ error: 'Failed to add book to collection' });
    });
}

// Remove a book from user's collection
function removeUserBook(req, res) {
  const userBookId = req.params.userBookId;

  if (!userBookId) {
    return res.status(400).json({ error: 'User book ID is required' });
  }

  let bookId;

  UserBook.findById(userBookId)
    .then(userbook => {
      if (!userbook) {
        throw { status: 404, message: 'Book not found in collection' };
      }
      bookId = userbook.bookId;
      return UserBook.count({ bookId: userbook.bookId });
    })
    .then(count => {
      // Only remove book if this is the last reference
      if (count <= 1) {
        return Book.deleteOne({ _id: bookId });
      }
      return true;
    })
    .then(() => {
      return UserBook.deleteOne({ _id: userBookId });
    })
    .then(() => {
      res.status(200).json({ message: 'Book removed successfully' });
    })
    .catch(err => {
      if (err.status) {
        res.status(err.status).json({ error: err.message });
      } else {
        console.error('Remove user book error:', err.message);
        res.status(500).json({ error: 'Failed to remove book from collection' });
      }
    });
}

// Increase book count in user's collection
function increaseUserBookCount(req, res) {
  const count = req.body.count || 1;
  const userBookId = req.params.userBookId;

  UserBook.findById(userBookId)
    .then(userbook => {
      if (userbook) {
        userbook.count += count;
        return userbook.save();
      } else {
        throw { status: 404, message: 'Book not found in collection' };
      }
    })
    .then(userbook => {
      res.json(userbook);
    })
    .catch(err => {
      if (err.status) {
        res.status(err.status).json({ error: err.message });
      } else {
        console.error('Update book count error:', err.message);
        res.status(500).json({ error: 'Failed to update book count' });
      }
    });
}

// Get user's book collection
function getUserBook(req, res) {
  const userID = req.user._id;
  const offset = parseInt(req.query.offset, 10) || 0;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

  const searchQuery = { userId: userID };
  searchQuery.isOwner = req.query.owner ? false : true;

  let count = 0;
  let pageCount = 0;

  UserBook.count(searchQuery)
    .then(userBookCount => {
      count = userBookCount;
      pageCount = Math.ceil(count / limit);
      return UserBook.find(searchQuery)
        .populate('bookId')
        .sort({ _id: -1 })
        .skip(offset)
        .limit(limit)
        .lean();
    })
    .then(userbook => {
      res.status(200).json({
        numberOfBook: count,
        pageCount: pageCount,
        currentPage: Math.floor(offset / limit) + 1,
        userbooks: userbook
      });
    })
    .catch(err => {
      console.error('Get user books error:', err.message);
      res.status(500).json({ error: 'Failed to get user books' });
    });
}

// Get all books (paginated)
function getAllBook(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const offset = parseInt(req.query.offset, 10) || 0;

  let numberOfBook = 0;
  let pageCount = 0;

  Book.count()
    .then(bookCount => {
      numberOfBook = bookCount;
      pageCount = Math.ceil(bookCount / limit);
      return Book.find()
        .skip(offset)
        .limit(limit)
        .sort({ _id: -1 })
        .lean();
    })
    .then(bookList => {
      res.json({
        numberOfBook: numberOfBook,
        pageCount: pageCount,
        currentPage: Math.floor(offset / limit) + 1,
        books: bookList
      });
    })
    .catch(err => {
      console.error('Get all books error:', err.message);
      res.status(500).json({ error: 'Failed to get books' });
    });
}

// Get owners of a specific book
function getBookOwner(req, res) {
  const bookId = req.params.bookId;

  if (!bookId) {
    return res.status(400).json({ error: 'Book ID is required' });
  }

  UserBook.find({ bookId: bookId })
    .populate('userId', 'username')
    .select('userId _id')
    .lean()
    .then(owners => {
      res.json(owners);
    })
    .catch(err => {
      console.error('Get book owners error:', err.message);
      res.status(500).json({ error: 'Failed to get book owners' });
    });
}

module.exports = {
  search,
  getAllBook,
  getUserBook,
  addUserBook,
  increaseUserBookCount,
  removeUserBook,
  getBookOwner
};

/**
 * Search field options:
 * - title
 * - author
 * - publisher
 * - subject
 * - isbn
 */

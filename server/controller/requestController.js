/**
 * Request Controller
 * Handles book trade requests between users
 */

const Request = require('../model/request');
const UserBook = require('../model/userBook');

// Request a book trade
function requestBook(req, res) {
  const requesterID = req.user._id;
  const ownerID = req.headers.ownerid;
  const bookID = req.params.bookID;

  // Validate required fields
  if (!ownerID) {
    return res.status(400).json({ error: 'Owner ID is required' });
  }

  if (!bookID) {
    return res.status(400).json({ error: 'Book ID is required' });
  }

  // Prevent requesting own book
  if (String(requesterID) === String(ownerID)) {
    return res.status(400).json({ error: 'Cannot request your own book' });
  }

  const newRequest = new Request({
    requesterID: requesterID,
    ownerID: ownerID,
    bookID: bookID
  });

  // Check for existing pending request
  Request.findOne({
    requesterID: requesterID,
    ownerID: ownerID,
    bookID: bookID,
    approved: false
  })
    .then(request => {
      if (request) {
        res.status(202).json({ message: 'Request already exists' });
        return null;
      }
      return newRequest.save();
    })
    .then(newrequest => {
      if (newrequest) {
        res.status(200).json(newrequest);
      }
    })
    .catch(err => {
      console.error('Request book error:', err.message);
      res.status(500).json({ error: 'Failed to create trade request' });
    });
}

// Get list of trade requests received by user
function getRequestedBookList(req, res) {
  const userID = req.user._id;
  const offset = parseInt(req.query.offset, 10) || 0;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

  let numberOfBook, pageCount, currentPage;

  Request.count({
    ownerID: userID,
    approved: false
  })
    .then(count => {
      numberOfBook = count;
      pageCount = Math.ceil(numberOfBook / limit);
      currentPage = Math.floor(offset / limit) + 1;
      return Request.find({
        ownerID: userID,
        approved: false
      })
        .sort({ _id: -1 })
        .populate('bookID')
        .skip(offset)
        .limit(limit)
        .lean();
    })
    .then(requestedBooks => {
      res.status(200).json({
        numberOfBook: numberOfBook,
        pageCount: pageCount,
        currentPage: currentPage,
        books: requestedBooks
      });
    })
    .catch(err => {
      console.error('Get requested books error:', err.message);
      res.status(500).json({ error: 'Failed to get trade requests' });
    });
}

// Get list of trade requests made by user
function offeredBookList(req, res) {
  const userID = req.user._id;
  const offset = parseInt(req.query.offset, 10) || 0;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

  let numberOfBook, pageCount, currentPage;

  Request.count({
    requesterID: userID,
    approved: false
  })
    .then(count => {
      numberOfBook = count;
      pageCount = Math.ceil(numberOfBook / limit);
      currentPage = Math.floor(offset / limit) + 1;
      return Request.find({
        requesterID: userID,
        approved: false
      })
        .sort({ _id: -1 })
        .populate('bookID')
        .skip(offset)
        .limit(limit)
        .lean();
    })
    .then(offeredBooks => {
      res.status(200).json({
        numberOfBook: numberOfBook,
        pageCount: pageCount,
        currentPage: currentPage,
        books: offeredBooks
      });
    })
    .catch(err => {
      console.error('Get offered books error:', err.message);
      res.status(500).json({ error: 'Failed to get offered trades' });
    });
}

// Approve a trade request
function approveTrade(req, res) {
  const requestId = req.params.requestID;

  if (!requestId) {
    return res.status(400).json({ error: 'Request ID is required' });
  }

  let newUserBook;

  Request.findOneAndUpdate(
    { _id: requestId },
    { approved: true },
    { new: true }
  )
    .then(request => {
      if (!request) {
        throw { status: 404, message: 'Trade request not found' };
      }

      newUserBook = new UserBook({
        userId: request.requesterID,
        bookId: request.bookID,
        isOwner: false
      });

      return UserBook.count({
        userId: request.requesterID,
        bookId: request.bookID,
        isOwner: false
      });
    })
    .then(count => {
      if (!count) {
        return newUserBook.save();
      } else {
        res.status(202).json({ message: 'User already has this book' });
        return null;
      }
    })
    .then(savedUserBook => {
      if (savedUserBook) {
        res.status(200).json(savedUserBook);
      }
    })
    .catch(err => {
      if (err.status) {
        res.status(err.status).json({ error: err.message });
      } else {
        console.error('Approve trade error:', err.message);
        res.status(500).json({ error: 'Failed to approve trade' });
      }
    });
}

// Reject a trade request
function rejectTrade(req, res) {
  const requestId = req.params.requestID;

  if (!requestId) {
    return res.status(400).json({ error: 'Request ID is required' });
  }

  Request.findByIdAndRemove(requestId)
    .then(request => {
      if (!request) {
        return res.status(404).json({ error: 'Trade request not found' });
      }
      res.status(200).json({ message: 'Trade request rejected' });
    })
    .catch(err => {
      console.error('Reject trade error:', err.message);
      res.status(500).json({ error: 'Failed to reject trade' });
    });
}

module.exports = {
  requestBook,
  getRequestedBookList,
  offeredBookList,
  approveTrade,
  rejectTrade
};

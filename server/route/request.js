/**
 * Trade Request Routes
 * Protected routes for book trade operations
 */

const router = require('express').Router();
const request = require('../controller/requestController');

// Request a book trade
router.route('/request/:bookID')
  .post(request.requestBook);

// Get incoming trade requests (as owner)
router.route('/requested/book')
  .get(request.getRequestedBookList);

// Get offered trade requests (as requester)
router.route('/offered/book')
  .get(request.offeredBookList);

// Approve or reject a trade request
router.route('/approve/book/:requestID')
  .put(request.approveTrade)
  .delete(request.rejectTrade);

module.exports = router;

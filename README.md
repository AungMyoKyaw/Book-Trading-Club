# Book Trading Club

A web application for book enthusiasts to trade books with other users. Users can search for books using Google Books API, add books to their collection, and request trades with other members.

## Features

- User authentication (signup, login, logout)
- Search books using Google Books API
- Add books to personal collection
- Request book trades with other users
- Manage trade requests (approve/reject)
- View borrowed books
- User profile management

## Prerequisites

- Node.js (v7.2.1 or higher)
- npm (v4.1.1 or higher)
- MongoDB database

## Installation

```bash
npm install
```

## Configuration

Set the following environment variables before running the application:

```bash
# Google Books API key for book search functionality
export API_KEY=Your_Google_API_KEY

# MongoDB connection URL
export BTC_DB=Your_MongoDB_URL

# Session secret (optional, defaults to a development value)
export SESSION_SECRET=Your_Session_Secret

# Port for production (optional, uses 4444 in development)
export PORT=Your_Port
```

## Running the Application

### Development

```bash
npm start
```

The server will start on port 4444 by default.

### Production

```bash
npm start production
```

Make sure to set the `PORT` environment variable for production.

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/signup` | Register a new user |
| POST | `/api/login` | Authenticate user |
| POST | `/api/logout` | Logout user |

### Protected Endpoints (Require Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/book/search` | Search books by keyword |
| GET | `/api/book` | Get all books |
| GET | `/api/book/user` | Get user's books |
| POST | `/api/book/user` | Add book to user's collection |
| PUT | `/api/book/user/:userBookId` | Update book count |
| DELETE | `/api/book/user/:userBookId` | Remove book from collection |
| GET | `/api/book/owner/:bookId` | Get owners of a book |
| GET | `/api/user` | Get user info |
| PUT | `/api/user` | Update user info |
| PUT | `/api/user/password` | Change password |
| POST | `/api/request/:bookID` | Request a book trade |
| GET | `/api/request` | Get incoming trade requests |
| GET | `/api/request/offered` | Get offered trade requests |
| PUT | `/api/request/:requestID` | Approve a trade request |
| DELETE | `/api/request/:requestID` | Reject a trade request |

## Tech Stack

- **Frontend**: Angular 2
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose
- **Authentication**: Passport.js with local strategy
- **External API**: Google Books API

## Testing

```bash
# Run unit tests
npm test

# Run end-to-end tests
npm run e2e
```

## Security Considerations

- Always use environment variables for sensitive configuration
- Set a strong `SESSION_SECRET` in production
- Ensure MongoDB is properly secured
- Use HTTPS in production

## License

MIT License - see LICENSE file for details.

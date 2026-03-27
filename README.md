# School Library Management API

A REST API for managing a school library system built with Node.js, Express, and MongoDB.

## Features

- Manage authors
- Manage books with borrowing/returning system
- Manage students
- Manage library attendants
- Authentication (JWT)
- Validation middleware
- Book search + pagination
- Borrow overdue check

## Prerequisites

- Node.js (v14 or higher)
- MongoDB

## Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Set up environment variables in `.env` file
4. Start MongoDB service
5. Run the server:
   ```
   npm start
   ```
   Or for development:
   ```
   npm run dev
   ```

## Environment Variables

Add the following to `.env`:

```ini
PORT=3000
MONGODB_URI=mongodb://localhost:27017/school-library
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=2h
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=password123
```

## Authentication

### Login
`POST /auth/login`

Request body:
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "token": "<jwt-token>"
}
```

Protected routes require header:
`Authorization: Bearer <jwt-token>`

## API Endpoints

### Authors
- `POST /authors` - Create author (auth required)
- `GET /authors` - Get all authors
- `GET /authors/:id` - Get single author
- `PUT /authors/:id` - Update author (auth required)
- `DELETE /authors/:id` - Delete author (auth required)

### Books
- `POST /books` - Create book (include author IDs, auth required)
- `GET /books` - Get all books (supports search & pagination)
- `GET /books/:id` - Get one book (populates authors; if `OUT`, also borrowedBy/issuedBy)
- `PUT /books/:id` - Update book (auth required)
- `DELETE /books/:id` - Delete book (auth required)
- `POST /books/:id/borrow` - Borrow book (auth required)
- `POST /books/:id/return` - Return book (auth required)
- `GET /books/overdue` - Get overdue borrowed books

### Students
- `POST /students` - Create student (auth required)
- `GET /students` - Get all students
- `GET /students/:id` - Get one student

### Library Attendants
- `POST /attendants` - Create attendant (auth required)
- `GET /attendants` - Get all attendants

## Books endpoint: search & pagination
`GET /books?search=<term>&page=<n>&limit=<n>`

- `search`: finds by `title`, `isbn`, or author name
- `page`: default 1
- `limit`: default 10

Response example:
```json
{
  "page": 1,
  "limit": 10,
  "total": 25,
  "totalPages": 3,
  "data": [ /* books */ ]
}
```

## Validation rules (selected)

### Create book
- `title`: required
- `isbn`: required, unique
- `authors`: required array of IDs

### Borrow book
- `studentId`: required valid MongoID
- `attendantId`: required valid MongoID
- `returnDate`: required ISO8601 date

### Student create
- `name`: required
- `email`: valid unique email
- `studentId`: required unique

### Attendant create
- `name`: required
- `staffId`: required unique

### Author create
- `name`: required

## Borrow/return business rules

Borrow endpoint `POST /books/:id/borrow` requires:
- book status must be `IN`
- set status to `OUT`
- set `borrowedBy`, `issuedBy`, `returnDate`

Return endpoint `POST /books/:id/return` requires:
- book status must be `OUT`
- set status to `IN`
- clear `borrowedBy`, `issuedBy`, `returnDate`

## Overdue rule

`GET /books/overdue` returns books where:
- `status` is `OUT`
- `returnDate` < now

## Usage Examples

### Create an Author
```json
POST /authors
{
  "name": "J.K. Rowling",
  "bio": "British author"
}
```

### Create a Book
```json
POST /books
{
  "title": "Harry Potter",
  "isbn": "978-0-7475-3269-9",
  "authors": ["author_id_here"]
}
```

### Borrow a Book
```json
POST /books/:id/borrow
{
  "studentId": "student_id_here",
  "attendantId": "attendant_id_here",
  "returnDate": "2026-04-01"
}
```

### Get paginated list
`GET /books?search=Harry&page=1&limit=5`

## Troubleshooting

- Ensure MongoDB is running on the default port (27017)
- Check that all dependencies are installed
- Verify environment variables are set correctly
- If 401/403, refresh JWT with `/auth/login` and set `Authorization` header

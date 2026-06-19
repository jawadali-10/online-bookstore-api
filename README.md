# Online Bookstore Management API

CS 224 — Web Technologies | Assignment No. 02
RESTful API built with Node.js, Express, and MongoDB to manage a bookstore's books.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file in the root folder (use `.env.example` as a template):
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/bookstore
   PORT=5000
   ```
   For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

3. Run the server:
   ```
   npm start
   ```
   or, for development with auto-restart:
   ```
   npm run dev
   ```

4. The API will be available at `http://localhost:5000`.

## Book Schema

| Field         | Type    | Notes                  |
|---------------|---------|-------------------------|
| title         | String  | required                |
| author        | String  | required                |
| genre         | String  |                          |
| price         | Number  | required                |
| publishedDate | Date    |                          |
| inStock       | Boolean | default: true            |

## API Routes

| Endpoint          | Method | Description           |
|--------------------|--------|------------------------|
| /api/books         | GET    | Get all books          |
| /api/books/:id      | GET    | Get a single book by ID |
| /api/books          | POST   | Add a new book          |
| /api/books/:id      | PUT    | Update a book by ID     |
| /api/books/:id      | DELETE | Delete a book by ID     |

### Search & Pagination

```
GET /api/books?author=Rowling&genre=Fantasy&page=1&limit=10
```

### Status Codes

- `200` success
- `201` created
- `400` bad request / validation error
- `404` not found

## Testing

Import `postman_collection.json` into Postman to test all routes, or use `curl`.

### Manual test walkthrough (curl)

```bash
# 1. Add a book
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Harry Potter and the Sorcerer''s Stone","author":"J.K. Rowling","genre":"Fantasy","price":14.99,"publishedDate":"1997-06-26"}'
# Expect: 201 Created, JSON of the new book (copy its "_id")

# 2. Get all books
curl http://localhost:5000/api/books

# 3. Get one book (replace <id>)
curl http://localhost:5000/api/books/<id>

# 4. Update a book
curl -X PUT http://localhost:5000/api/books/<id> \
  -H "Content-Type: application/json" \
  -d '{"price":12.99,"inStock":false}'

# 5. Delete a book
curl -X DELETE http://localhost:5000/api/books/<id>

# 6. Search
curl "http://localhost:5000/api/books?author=Rowling&genre=Fantasy"

# 7. Pagination
curl "http://localhost:5000/api/books?page=1&limit=2"

# 8. Validation error (missing required field) -> expect 400
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{"author":"No Title Here"}'

# 9. Not found -> expect 404
curl http://localhost:5000/api/books/000000000000000000000000

# 10. Invalid route -> expect 404 from notFound middleware
curl http://localhost:5000/api/nonexistent
```

Each request is also logged in the server console by the `requestLogger` middleware, e.g.:
```
[2026-06-19T10:15:32.123Z] POST /api/books
```

## Deployment

### 1. MongoDB Atlas (cloud database)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas.
2. Under **Database Access**, create a database user with a username/password.
3. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere) so Vercel can reach it.
4. Click **Connect → Drivers**, copy the connection string, and replace `<username>`, `<password>`, and add your database name, e.g.:
   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/bookstore?retryWrites=true&w=majority
   ```
5. Put this in your local `.env` as `MONGO_URI` to test the connection:
   ```bash
   npm run dev
   ```
   You should see `Connected to MongoDB` in the console.

### 2. Deploy to Vercel

This project already includes `vercel.json`, and `server.js` exports the Express `app` for serverless use.

1. Install the Vercel CLI (one-time): `npm install -g vercel`
2. From the project folder, run:
   ```bash
   vercel
   ```
   Follow the prompts (link/create a project).
3. Add your environment variable so the deployed app can reach MongoDB:
   ```bash
   vercel env add MONGO_URI
   ```
   Paste your Atlas connection string when prompted (select all environments).
4. Deploy to production:
   ```bash
   vercel --prod
   ```
5. Vercel will print a live URL, e.g. `https://online-bookstore-api.vercel.app`. Test it:
   ```bash
   curl https://online-bookstore-api.vercel.app/api/books
   ```

Submit this live URL in the Google Classroom private comment along with your GitHub repo link, as required by the assignment.

### 3. Push to GitHub

```bash
cd online-bookstore-api
git init
git add .
git commit -m "Initial commit: Online Bookstore Management API"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
`.env` is already excluded via `.gitignore`, so your real credentials won't be pushed.

## Project Structure

```
online-bookstore-api/
├── server.js
├── vercel.json
├── package.json
├── .env.example
├── .gitignore
├── postman_collection.json
├── models/
│   └── Book.js
├── routes/
│   └── books.js
└── middleware/
    ├── logger.js
    └── errorHandler.js
```

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const requestLogger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const bookRoutes = require('./routes/books');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookstore';

// ----- Database connection -----
// Cached so we don't reconnect on every request when running as a
// serverless function (e.g. on Vercel).
let isConnected = false;
const connectDB = async () => {
  if (isConnected && mongoose.connection.readyState === 1) return;
  await mongoose.connect(MONGO_URI);
  isConnected = true;
  console.log('Connected to MongoDB');
};

// ----- Middleware -----
app.use(express.json()); // parse JSON request bodies
app.use(requestLogger); // log every request (method, endpoint, date/time)

// Make sure the DB is connected before any route runs
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// ----- Root route -----
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Online Bookstore Management API is running',
  });
});

// ----- API Routes -----
app.use('/api/books', bookRoutes);

// ----- 404 + Error Handling (must be last) -----
app.use(notFound);
app.use(errorHandler);

// ----- Start the server -----
// Only call app.listen() when this file is run directly (e.g. `node server.js`
// or `npm start`). On Vercel, this file is imported as a serverless function
// instead, so `require.main === module` is false there and app.listen is skipped.
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;

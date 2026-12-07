// server.js - Entry point for the CVSU Lost & Found Board API server

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const multer = require('multer');

// --- Route imports ---
const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');
const claimRoutes = require('./routes/claims');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware --------------------------------------------------------------

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically at /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Routes ------------------------------------------------------------------

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);

// Health-check root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'CVSU Lost & Found Board API is running.' });
});

// --- Global Error Handler (Multer & validation errors) -----------------------
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image must be smaller than 5 MB.' });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err && err.message && err.message.includes('image files')) {
    return res.status(400).json({ message: err.message });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ message: 'Internal server error.' });
});

// --- MongoDB Connection ------------------------------------------------------

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

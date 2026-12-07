// routes/items.js - CRUD routes for lost/found items

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');

const ALLOWED_CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Books', 'IDs & Cards', 'Others'];
const ALLOWED_STATUSES = ['lost', 'found', 'claimed'];

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// --- Multer Configuration ---------------------------------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, GIF, or WebP image files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

// Helper to safely delete an uploaded image when an item is deleted or replaced
const removeUploadedFile = (filename) => {
  if (!filename) return;
  const filePath = path.join(uploadsDir, filename);
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Failed to remove upload file:', err.message);
    }
  });
};

// --- GET /api/items ----------------------------------------------------------
/**
 * Public. Returns a filtered list of items.
 * Query params (all optional): search, category, location, status
 */
router.get('/', async (req, res) => {
  try {
    const { search, category, location, status } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const term = search.trim();
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
      ];
    }
    if (category && ALLOWED_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (location && location.trim()) {
      filter.location = { $regex: location.trim(), $options: 'i' };
    }
    if (status && ALLOWED_STATUSES.includes(status)) {
      filter.status = status;
    }

    const items = await Item.find(filter)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json(items);
  } catch (err) {
    console.error('GET /items error:', err);
    return res.status(500).json({ message: 'Failed to retrieve items.' });
  }
});

// --- GET /api/items/:id ------------------------------------------------------
/**
 * Public. Returns a single item by ID, with populated poster & claims.
 */
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id).populate('postedBy', 'name email');
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const claims = await Claim.find({ item: item._id })
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ ...item.toObject(), claims });
  } catch (err) {
    console.error('GET /items/:id error:', err);
    return res.status(500).json({ message: 'Failed to retrieve item.' });
  }
});

// --- POST /api/items ---------------------------------------------------------
/**
 * Protected. Create a new item posting (multipart/form-data).
 */
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const category = req.body.category;
    const location = typeof req.body.location === 'string' ? req.body.location.trim() : '';
    const status = req.body.status || 'lost';
    const { dateReported } = req.body;

    if (!title || !description || !category || !location) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Please provide title, description, category, and location.' });
    }
    if (title.length < 3) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Title must be at least 3 characters.' });
    }
    if (description.length < 10) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Description must be at least 10 characters.' });
    }
    if (location.length < 2) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Location must be at least 2 characters.' });
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Invalid category selected.' });
    }
    if (!['lost', 'found'].includes(status)) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: "Status must be 'lost' or 'found'." });
    }

    const item = await Item.create({
      title,
      description,
      category,
      location,
      status,
      imageUrl: req.file ? req.file.filename : null,
      dateReported: dateReported ? new Date(dateReported) : Date.now(),
      postedBy: req.user.id,
    });

    await item.populate('postedBy', 'name email');
    return res.status(201).json(item);
  } catch (err) {
    if (req.file) removeUploadedFile(req.file.filename);
    console.error('POST /items error:', err);
    return res.status(500).json({ message: 'Failed to create item.' });
  }
});

// --- PUT /api/items/:id ------------------------------------------------------
/**
 * Protected. Update an item (owner or admin only).
 */
router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      if (req.file) removeUploadedFile(req.file.filename);
      return res.status(403).json({ message: 'You are not authorized to edit this item.' });
    }

    const { title, description, category, location, status, dateReported } = req.body;

    if (title !== undefined) {
      const trimmed = String(title).trim();
      if (trimmed.length < 3) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Title must be at least 3 characters.' });
      }
      item.title = trimmed;
    }
    if (description !== undefined) {
      const trimmed = String(description).trim();
      if (trimmed.length < 10) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Description must be at least 10 characters.' });
      }
      item.description = trimmed;
    }
    if (location !== undefined) {
      const trimmed = String(location).trim();
      if (trimmed.length < 2) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Location must be at least 2 characters.' });
      }
      item.location = trimmed;
    }
    if (category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(category)) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Invalid category selected.' });
      }
      item.category = category;
    }
    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        if (req.file) removeUploadedFile(req.file.filename);
        return res.status(400).json({ message: 'Invalid status selected.' });
      }
      item.status = status;
    }
    if (dateReported) {
      item.dateReported = new Date(dateReported);
    }
    if (req.file) {
      removeUploadedFile(item.imageUrl);
      item.imageUrl = req.file.filename;
    }

    const updated = await item.save();
    await updated.populate('postedBy', 'name email');
    return res.status(200).json(updated);
  } catch (err) {
    if (req.file) removeUploadedFile(req.file.filename);
    console.error('PUT /items/:id error:', err);
    return res.status(500).json({ message: 'Failed to update item.' });
  }
});

// --- DELETE /api/items/:id ---------------------------------------------------
/**
 * Protected. Delete an item and its associated claims (owner or admin only).
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    const isOwner = item.postedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to delete this item.' });
    }

    // Cascade-delete claims referencing this item & remove its image from disk
    await Claim.deleteMany({ item: item._id });
    removeUploadedFile(item.imageUrl);
    await item.deleteOne();

    return res.status(200).json({ message: 'Item deleted successfully.' });
  } catch (err) {
    console.error('DELETE /items/:id error:', err);
    return res.status(500).json({ message: 'Failed to delete item.' });
  }
});

// --- POST /api/items/:id/claims ----------------------------------------------
/**
 * Protected. Submit a claim on a specific item.
 * Body: { message }
 */
router.post('/:id/claims', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID.' });
    }

    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length < 20) {
      return res.status(400).json({ message: 'Please provide at least 20 characters explaining your claim.' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }
    if (item.status === 'claimed') {
      return res.status(400).json({ message: 'This item has already been claimed.' });
    }
    if (item.postedBy.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot claim your own item.' });
    }

    const duplicate = await Claim.findOne({ item: req.params.id, claimedBy: req.user.id });
    if (duplicate) {
      return res.status(409).json({ message: 'You have already submitted a claim for this item.' });
    }

    const claim = await Claim.create({
      item: req.params.id,
      claimedBy: req.user.id,
      message,
    });

    await claim.populate('claimedBy', 'name email');
    return res.status(201).json(claim);
  } catch (err) {
    console.error('POST /items/:id/claims error:', err);
    return res.status(500).json({ message: 'Failed to submit claim.' });
  }
});

module.exports = router;

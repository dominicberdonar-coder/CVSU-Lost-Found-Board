// models/Item.js - Mongoose schema for lost/found items
// Milestone 3: renamed photo -> imageUrl, added explicit dateReported field

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Clothing', 'Accessories', 'Books', 'IDs & Cards', 'Others'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['lost', 'found', 'claimed'],
      default: 'lost',
    },
    // URL/filename of the uploaded photo -- served statically via /uploads
    imageUrl: {
      type: String,
      default: null,
    },
    // Date the item was actually reported/found (defaults to now if not supplied)
    dateReported: {
      type: Date,
      default: Date.now,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Item must have a poster'],
    },
  },
  {
    timestamps: true, // createdAt / updatedAt handled automatically
  }
);

module.exports = mongoose.model('Item', itemSchema);

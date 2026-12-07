// routes/claims.js - Admin routes for viewing, approving, and rejecting claims

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect, adminOnly } = require('../middleware/auth');

// --- GET /api/claims ---------------------------------------------------------
/**
 * Admin only. List all claims across the system.
 */
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'title status category location imageUrl')
      .populate('claimedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json(claims);
  } catch (err) {
    console.error('GET /claims error:', err);
    return res.status(500).json({ message: 'Failed to retrieve claims.' });
  }
});

// --- PUT /api/claims/:id -----------------------------------------------------
/**
 * Admin only. Approve or reject a claim.
 * Body: { status: 'approved' | 'rejected' }
 * Approving marks the linked item as 'claimed'.
 */
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid claim ID.' });
    }

    const { status } = req.body;
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'." });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'approved') {
      await Item.findByIdAndUpdate(claim.item, { status: 'claimed' });
    }

    await claim.populate([
      { path: 'item', select: 'title status category location imageUrl' },
      { path: 'claimedBy', select: 'name email' },
    ]);

    return res.status(200).json({ message: `Claim ${status}.`, claim });
  } catch (err) {
    console.error('PUT /claims/:id error:', err);
    return res.status(500).json({ message: 'Failed to update claim.' });
  }
});

module.exports = router;

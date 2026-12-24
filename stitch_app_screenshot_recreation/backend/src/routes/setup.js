const express = require('express');
const mongoose = require('mongoose');
const SetupRequest = require('../models/SetupRequest');
const requireAuth = require('../middleware/auth');
const requireAdmin = require('../middleware/admin');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    return res.json(await SetupRequest.find({ restaurant: req.auth.restaurantId }).sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { notes, logoUrl, menuFileName } = req.body;
    const created = await SetupRequest.create({
      restaurant: req.auth.restaurantId,
      notes: typeof notes === 'string' ? notes.trim() : '',
      logoUrl: typeof logoUrl === 'string' ? logoUrl.trim() : '',
      menuFileName: typeof menuFileName === 'string' ? menuFileName.trim() : ''
    });
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid setup request id' });
    const { status } = req.body;
    if (!['submitted', 'in_review', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updated = await SetupRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Setup request not found' });
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

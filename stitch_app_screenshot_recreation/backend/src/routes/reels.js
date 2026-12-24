const express = require('express');
const mongoose = require('mongoose');
const ReelSubmission = require('../models/ReelSubmission');
const Restaurant = require('../models/Restaurant');
const requireAuth = require('../middleware/auth');
const { requireTable } = require('../middleware/table');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    return res.json(await ReelSubmission.find({ restaurant: req.auth.restaurantId }).sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireTable, async (req, res, next) => {
  try {
    const { dishName, caption, mediaUrl } = req.body;
    if (typeof dishName !== 'string' || !dishName.trim()) {
      return res.status(400).json({ message: 'Dish name is required' });
    }
    const created = await ReelSubmission.create({
      restaurant: req.restaurant._id,
      dishName: dishName.trim(),
      caption: typeof caption === 'string' ? caption.trim() : '',
      mediaUrl: typeof mediaUrl === 'string' ? mediaUrl.trim() : ''
    });
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid reel id' });
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const restaurant = await Restaurant.findById(req.auth.restaurantId).lean();
    const pointsAwarded = status === 'approved' ? (restaurant?.gamesConfig?.reelPoints || 5) : 0;
    const updated = await ReelSubmission.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.auth.restaurantId },
      { status, pointsAwarded },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Reel submission not found' });
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

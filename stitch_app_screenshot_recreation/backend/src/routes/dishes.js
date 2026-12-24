const express = require('express');
const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const requireAuth = require('../middleware/auth');
const { validateDish } = require('../utils/validation');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);
const allowedFields = ['name', 'description', 'price', 'category', 'isAvailable', 'image', 'allergens', 'verificationStatus', 'classification'];

function getDishUpdates(body) {
  const updates = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      const modelField = field === 'isAvailable' ? 'available' : field === 'image' ? 'imageUrl' : field;
      updates[modelField] = body[field];
    }
  }
  return updates;
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    return res.json(await Dish.find({ restaurant: req.auth.restaurantId }).sort({ category: 1, name: 1 }));
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const updates = getDishUpdates(req.body || {});
    const errors = validateDish(updates);
    // Without this, a dish sent with no choice would be stored as Vegetarian.
    if (updates.classification === undefined) errors.push('classification is required');
    if (errors.length) return res.status(400).json({ message: 'Invalid dish', errors });
    return res.status(201).json(await Dish.create({ ...updates, price: Number(updates.price), restaurant: req.auth.restaurantId }));
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid dish id' });
    const dish = await Dish.findOne({ _id: req.params.id, restaurant: req.auth.restaurantId });
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    return res.json(dish);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid dish id' });
    const updates = getDishUpdates(req.body || {});
    const errors = validateDish(updates);
    if (errors.length) return res.status(400).json({ message: 'Invalid dish', errors });
    updates.price = Number(updates.price);
    const dish = await Dish.findOneAndUpdate({ _id: req.params.id, restaurant: req.auth.restaurantId }, updates, { new: true, runValidators: true });
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    return res.json(dish);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid dish id' });
    const dish = await Dish.findOneAndDelete({ _id: req.params.id, restaurant: req.auth.restaurantId });
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    return res.json({ message: 'Dish deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

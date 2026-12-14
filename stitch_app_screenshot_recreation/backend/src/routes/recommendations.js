const express = require('express');
const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const restaurant = req.query.restaurantId && mongoose.isValidObjectId(req.query.restaurantId)
      ? await Restaurant.findById(req.query.restaurantId).lean()
      : ((await Restaurant.findOne({ name: 'Regal Dining' }).lean())
        || (await Restaurant.findOne({ name: 'Green Leaf Kitchen' }).lean())
        || await Restaurant.findOne().sort({ createdAt: 1 }).lean());
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const budget = Number(req.query.budget);
    if (!Number.isFinite(budget) || budget < 0) return res.status(400).json({ message: 'A valid non-negative budget is required' });
    const dishes = await Dish.find({ restaurant: restaurant._id, available: true, price: { $lte: budget } }).sort({ price: 1 }).lean();
    const combinations = [];
    for (let index = 0; index < dishes.length; index += 1) {
      for (let next = index + 1; next < dishes.length; next += 1) {
        const total = dishes[index].price + dishes[next].price;
        if (total <= budget) combinations.push({ dishes: [dishes[index], dishes[next]], total });
      }
    }
    combinations.sort((a, b) => b.total - a.total);
    return res.json({ budget, dishes, combinations: combinations.slice(0, 5) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

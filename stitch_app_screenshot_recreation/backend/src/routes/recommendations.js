const express = require('express');
const Dish = require('../models/Dish');
const { requireTable } = require('../middleware/table');

const router = express.Router();

router.get('/', requireTable, async (req, res, next) => {
  try {
    const budget = Number(req.query.budget);
    if (!Number.isFinite(budget) || budget < 0) return res.status(400).json({ message: 'A valid non-negative budget is required' });
    const dishes = await Dish.find({ restaurant: req.restaurant._id, available: true, price: { $lte: budget } }).sort({ price: 1 }).lean();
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

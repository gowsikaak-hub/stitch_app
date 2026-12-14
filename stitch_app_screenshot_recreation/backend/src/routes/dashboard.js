const express = require('express');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [restaurant, dishes] = await Promise.all([
      Restaurant.findById(req.auth.restaurantId).lean(),
      Dish.find({ restaurant: req.auth.restaurantId }).sort({ category: 1, name: 1 }).lean()
    ]);

    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const verifiedCount = dishes.filter((dish) => dish.verificationStatus === 'verified').length;
    return res.json({
      restaurant,
      dishes,
      metrics: {
        totalMenuItems: dishes.length,
        verifiedDishes: verifiedCount,
        dishesNeedingReview: dishes.length - verifiedCount
      }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

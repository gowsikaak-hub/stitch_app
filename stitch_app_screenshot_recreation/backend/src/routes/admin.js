const express = require('express');
const Restaurant = require('../models/Restaurant');
const Owner = require('../models/Owner');
const Dish = require('../models/Dish');
const SetupRequest = require('../models/SetupRequest');
const requireAdmin = require('../middleware/admin');

const router = express.Router();

router.get('/overview', requireAdmin, async (req, res, next) => {
  try {
    const [restaurantsCount, ownersCount, dishesCount, setupRequests, restaurants] = await Promise.all([
      Restaurant.countDocuments(),
      Owner.countDocuments(),
      Dish.countDocuments(),
      SetupRequest.find().populate('restaurant', 'name').sort({ createdAt: -1 }).limit(10).lean(),
      Restaurant.find().sort({ createdAt: -1 }).limit(10).lean()
    ]);

    return res.json({
      totals: {
        restaurants: restaurantsCount,
        owners: ownersCount,
        dishes: dishesCount,
        pendingSetupRequests: setupRequests.filter((s) => s.status !== 'completed').length
      },
      restaurants,
      setupRequests
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

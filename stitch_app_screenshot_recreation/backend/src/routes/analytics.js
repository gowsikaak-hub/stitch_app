const express = require('express');
const Dish = require('../models/Dish');
const Song = require('../models/Song');
const SongRequest = require('../models/SongRequest');
const ReelSubmission = require('../models/ReelSubmission');
const Restaurant = require('../models/Restaurant');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const restaurantId = req.auth.restaurantId;
    const [restaurant, dishes, songsCount, songRequests, reels] = await Promise.all([
      Restaurant.findById(restaurantId).lean(),
      Dish.find({ restaurant: restaurantId }).lean(),
      Song.countDocuments({ restaurant: restaurantId }),
      SongRequest.find({ restaurant: restaurantId }).lean(),
      ReelSubmission.find({ restaurant: restaurantId }).lean()
    ]);

    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const verifiedDishes = dishes.filter((d) => d.verificationStatus === 'verified').length;
    const categoryBreakdown = dishes.reduce((acc, dish) => {
      acc[dish.category] = (acc[dish.category] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      restaurant: restaurant.name,
      subscription: restaurant.subscription || { plan: 'Pro', status: 'active' },
      menu: {
        totalDishes: dishes.length,
        availableDishes: dishes.filter((d) => d.available).length,
        verifiedDishes,
        verificationRate: dishes.length ? Math.round((verifiedDishes / dishes.length) * 100) : 0,
        categoryBreakdown
      },
      music: {
        librarySongs: songsCount,
        totalRequests: songRequests.length,
        pendingRequests: songRequests.filter((r) => r.status === 'pending').length,
        approvedRequests: songRequests.filter((r) => r.status === 'approved').length
      },
      engagement: {
        totalReels: reels.length,
        approvedReels: reels.filter((r) => r.status === 'approved').length,
        qrLocations: (restaurant.qrLocations || []).length
      }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

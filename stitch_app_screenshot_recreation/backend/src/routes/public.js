const express = require('express');
const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

const router = express.Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findRestaurant(query) {
  if (query.restaurantId && mongoose.isValidObjectId(query.restaurantId)) {
    return Restaurant.findById(query.restaurantId).lean();
  }
  if (query.restaurantName) {
    return Restaurant.findOne({ name: new RegExp(`^${query.restaurantName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).lean();
  }
  return (await Restaurant.findOne({ name: 'Regal Dining' }).lean())
    || (await Restaurant.findOne({ name: 'Green Leaf Kitchen' }).lean())
    || Restaurant.findOne().sort({ createdAt: 1 }).lean();
}

router.get('/menu', async (req, res, next) => {
  try {
    const restaurant = await findRestaurant(req.query);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const filter = { restaurant: restaurant._id, available: true };
    if (req.query.search) {
      const search = escapeRegex(req.query.search);
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { ingredients: new RegExp(search, 'i') }
      ];
    }
    if (req.query.category) filter.category = new RegExp(`^${req.query.category}$`, 'i');
    const dishes = await Dish.find(filter).sort({ category: 1, name: 1 }).lean();
    return res.json({ restaurant, dishes });
  } catch (error) {
    return next(error);
  }
});

router.get('/dishes/:idOrName', async (req, res, next) => {
  try {
    const restaurant = await findRestaurant(req.query);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const param = req.params.idOrName;
    const dish = mongoose.isValidObjectId(param)
      ? await Dish.findOne({ _id: param, restaurant: restaurant._id }).lean()
      : await Dish.findOne({ restaurant: restaurant._id, name: new RegExp(`^${escapeRegex(param)}$`, 'i') }).lean();
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    return res.json({ restaurant, dish });
  } catch (error) {
    return next(error);
  }
});

router.post('/allergy-assistant', async (req, res, next) => {
  try {
    const { question, dishName, restaurantId } = req.body;
    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }
    const restaurant = await findRestaurant({ restaurantId });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const q = question.toLowerCase();
    const targetDish = dishName
      ? await Dish.findOne({ restaurant: restaurant._id, name: new RegExp(escapeRegex(dishName), 'i') }).lean()
      : await Dish.findOne({ restaurant: restaurant._id, available: true }).lean();

    if (!targetDish) {
      return res.json({
        answer: 'Please check directly with your server for the latest allergen details.',
        verificationStatus: 'requires_confirmation'
      });
    }

    const parts = [`${targetDish.name} (${targetDish.classification})`];
    if (q.includes('spicy') || q.includes('spice')) {
      parts.push(`Spice level: ${targetDish.spiceLevel}.`);
    }
    if (q.includes('ingredient')) {
      parts.push(`Ingredients: ${(targetDish.ingredients || []).join(', ') || 'Not listed'}.`);
    }
    if (q.includes('nut') || q.includes('allerg') || q.includes('gluten') || q.includes('milk') || q.includes('vegan')) {
      const allergens = targetDish.allergens && targetDish.allergens.length ? targetDish.allergens.join(', ') : 'None listed';
      parts.push(`Declared allergens: ${allergens}.`);
    }
    if (parts.length === 1) {
      const allergens = targetDish.allergens && targetDish.allergens.length ? targetDish.allergens.join(', ') : 'none listed';
      parts.push(`Spice: ${targetDish.spiceLevel}. Allergens: ${allergens}. ${targetDish.preparationNotes || ''}`.trim());
    }
    return res.json({
      dish: targetDish.name,
      verificationStatus: targetDish.verificationStatus,
      answer: parts.join(' ')
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/trivia', async (req, res, next) => {
  try {
    const restaurant = await findRestaurant(req.query);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const dishes = await Dish.find({ restaurant: restaurant._id, available: true }).limit(5).lean();
    const questions = dishes.map((dish) => ({
      question: `Which category does "${dish.name}" belong to?`,
      options: ['Starters', 'Mains', 'Breads', 'Desserts', 'Drinks'],
      answer: dish.category,
      points: restaurant.gamesConfig?.triviaPoints || 200
    }));
    return res.json({ restaurant: restaurant.name, questions });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

const express = require('express');
const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const { requireTable, publicRestaurant } = require('../middleware/table');

const router = express.Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/restaurants', async (req, res, next) => {
  try {
    return res.json(await Restaurant.find().select('name address').sort({ name: 1 }).lean());
  } catch (error) {
    return next(error);
  }
});

// Every route below answers for one restaurant.
router.use(requireTable);

router.get('/table', (req, res) => res.json({ restaurant: publicRestaurant(req.restaurant), table: req.table }));

router.get('/menu', async (req, res, next) => {
  try {
    const { restaurant } = req;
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
    return res.json({ restaurant: publicRestaurant(restaurant), dishes });
  } catch (error) {
    return next(error);
  }
});

router.get('/dishes/:idOrName', async (req, res, next) => {
  try {
    const { restaurant } = req;
    const param = req.params.idOrName;
    const dish = mongoose.isValidObjectId(param)
      ? await Dish.findOne({ _id: param, restaurant: restaurant._id }).lean()
      : await Dish.findOne({ restaurant: restaurant._id, name: new RegExp(`^${escapeRegex(param)}$`, 'i') }).lean();
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    return res.json({ restaurant: publicRestaurant(restaurant), dish });
  } catch (error) {
    return next(error);
  }
});

// Dishes the question is about: any named in the question, otherwise the dish the customer is viewing.
function findQuestionDishes(dishes, question, dishName) {
  const mentioned = dishes.filter((dish) => new RegExp(`(^|\\W)${escapeRegex(dish.name)}(\\W|$)`, 'i').test(question));
  if (mentioned.length) {
    // Ignore a name that is only part of a longer one, such as "Naan" in "Garlic Naan".
    return mentioned.filter((dish) => !mentioned.some((other) => other.name.length > dish.name.length
      && other.name.toLowerCase().includes(dish.name.toLowerCase())));
  }
  const name = typeof dishName === 'string' ? dishName.trim().toLowerCase() : '';
  if (!name) return [];
  const match = dishes.find((dish) => dish.name.toLowerCase() === name)
    || dishes.find((dish) => dish.name.toLowerCase().includes(name));
  return match ? [match] : [];
}

function describeVerifiedDish(dish, q) {
  const allergens = (dish.allergens || []).join(', ');
  const parts = [`${dish.name} (${dish.classification})`];
  if (q.includes('spicy') || q.includes('spice')) {
    parts.push(`Spice level: ${dish.spiceLevel}.`);
  }
  if (q.includes('ingredient')) {
    parts.push(`Ingredients: ${(dish.ingredients || []).join(', ') || 'Not listed'}.`);
  }
  if (q.includes('nut') || q.includes('allerg') || q.includes('gluten') || q.includes('milk') || q.includes('vegan')) {
    parts.push(`Declared allergens: ${allergens || 'None listed'}.`);
  }
  if (parts.length === 1) {
    parts.push(`Spice: ${dish.spiceLevel}. Allergens: ${allergens || 'none listed'}. ${dish.preparationNotes || ''}`.trim());
  }
  return parts.join(' ');
}

router.post('/allergy-assistant', async (req, res, next) => {
  try {
    const { question, dishName } = req.body;
    if (typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }
    const { restaurant } = req;

    const dishes = await Dish.find({ restaurant: restaurant._id }).lean();
    const targets = findQuestionDishes(dishes, question, dishName);
    const phone = restaurant.phone || '';

    if (!targets.length) {
      return res.json({
        answer: 'Please check directly with your server for the latest allergen details.',
        verificationStatus: 'requires_confirmation',
        phone
      });
    }

    const dish = targets.map((target) => target.name).join(', ');
    // Never share details of a dish the restaurant has not verified, whatever the question is.
    const unverified = targets.filter((target) => target.verificationStatus !== 'verified');
    if (unverified.length) {
      const names = unverified.map((target) => target.name).join(' and ');
      return res.json({
        dish,
        verificationStatus: unverified.some((target) => target.verificationStatus === 'requires_confirmation') ? 'requires_confirmation' : 'incomplete',
        answer: `The restaurant has not verified the allergen information for ${names}, so I can't answer this safely. Please contact the restaurant before ordering.`,
        phone
      });
    }

    return res.json({
      dish,
      verificationStatus: 'verified',
      answer: targets.map((target) => describeVerifiedDish(target, question.toLowerCase())).join(' '),
      phone
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/trivia', async (req, res, next) => {
  try {
    const { restaurant } = req;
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

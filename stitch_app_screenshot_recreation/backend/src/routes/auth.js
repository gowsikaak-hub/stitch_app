const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Owner = require('../models/Owner');
const Restaurant = require('../models/Restaurant');
const requireAuth = require('../middleware/auth');
const { isNonEmptyString, validateEmail } = require('../utils/validation');

const router = express.Router();

function issueToken(owner) {
  const restaurantId = owner.restaurant && owner.restaurant._id ? owner.restaurant._id : owner.restaurant;
  return jwt.sign({ ownerId: owner._id.toString(), restaurantId: restaurantId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, restaurant } = req.body;
    if (!isNonEmptyString(name, 100) || !validateEmail(email) || typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Name, valid email, and a password of 8-128 characters are required' });
    }
    if (!restaurant || !isNonEmptyString(restaurant.name, 150)) return res.status(400).json({ message: 'Restaurant name is required' });
    if (await Owner.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ message: 'An owner with this email already exists' });

    const restaurantDoc = await Restaurant.create(restaurant);
    const passwordHash = await bcrypt.hash(password, 12);
    const owner = await Owner.create({ name, email, passwordHash, restaurant: restaurantDoc._id });
    return res.status(201).json({ token: issueToken(owner), owner: { id: owner._id, name: owner.name, email: owner.email }, restaurant: restaurantDoc });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!validateEmail(email) || typeof password !== 'string' || password.length === 0) return res.status(400).json({ message: 'Valid email and password are required' });
    const owner = await Owner.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash').populate('restaurant');
    if (!owner || !(await bcrypt.compare(password, owner.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
    return res.json({ token: issueToken(owner), owner: { id: owner._id, name: owner.name, email: owner.email }, restaurant: owner.restaurant });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const owner = await Owner.findById(req.auth.ownerId).populate('restaurant');
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    return res.json({ owner: { id: owner._id, name: owner.name, email: owner.email }, restaurant: owner.restaurant });
  } catch (error) {
    return next(error);
  }
});

router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      if (!isNonEmptyString(req.body.name, 100)) return res.status(400).json({ message: 'Name is required' });
      updates.name = req.body.name.trim();
    }
    if (req.body.email !== undefined) {
      if (!validateEmail(req.body.email)) return res.status(400).json({ message: 'A valid email is required' });
      updates.email = req.body.email.toLowerCase().trim();
    }
    if (updates.email && await Owner.exists({ email: updates.email, _id: { $ne: req.auth.ownerId } })) {
      return res.status(409).json({ message: 'An owner with this email already exists' });
    }
    const owner = await Owner.findByIdAndUpdate(req.auth.ownerId, updates, { new: true, runValidators: true });
    if (!owner) return res.status(404).json({ message: 'Owner not found' });
    return res.json({ id: owner._id, name: owner.name, email: owner.email });
  } catch (error) {
    return next(error);
  }
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ message: 'Current password and a new password of 8-128 characters are required' });
    }
    const owner = await Owner.findById(req.auth.ownerId).select('+passwordHash');
    if (!owner || !(await bcrypt.compare(currentPassword, owner.passwordHash))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    owner.passwordHash = await bcrypt.hash(newPassword, 12);
    await owner.save();
    return res.json({ message: 'Password updated successfully' });
  } catch (error) {
    return next(error);
  }
});

router.delete('/me', requireAuth, async (req, res, next) => {
  try {
    const Dish = require('../models/Dish');
    const Song = require('../models/Song');
    const SongRequest = require('../models/SongRequest');
    const ReelSubmission = require('../models/ReelSubmission');
    const SetupRequest = require('../models/SetupRequest');

    await Promise.all([
      Dish.deleteMany({ restaurant: req.auth.restaurantId }),
      Song.deleteMany({ restaurant: req.auth.restaurantId }),
      SongRequest.deleteMany({ restaurant: req.auth.restaurantId }),
      ReelSubmission.deleteMany({ restaurant: req.auth.restaurantId }),
      SetupRequest.deleteMany({ restaurant: req.auth.restaurantId }),
      Restaurant.findByIdAndDelete(req.auth.restaurantId),
      Owner.findByIdAndDelete(req.auth.ownerId)
    ]);
    return res.json({ message: 'Owner account and restaurant data deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

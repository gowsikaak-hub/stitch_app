const express = require('express');
const Restaurant = require('../models/Restaurant');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    return res.json(restaurant);
  } catch (error) {
    return next(error);
  }
});

router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const allowed = ['name', 'type', 'address', 'phone', 'contactEmail', 'logoUrl'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (updates.name !== undefined && (typeof updates.name !== 'string' || !updates.name.trim())) return res.status(400).json({ message: 'Restaurant name is required' });
    const restaurant = await Restaurant.findByIdAndUpdate(req.auth.restaurantId, updates, { new: true, runValidators: true });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    return res.json(restaurant);
  } catch (error) {
    return next(error);
  }
});

router.put('/me/brand', requireAuth, async (req, res, next) => {
  try {
    const { theme, buttonShape, tagline } = req.body;
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    restaurant.brandConfig = {
      theme: typeof theme === 'string' && theme.trim() ? theme.trim() : restaurant.brandConfig?.theme || 'Burgundy Luxe',
      buttonShape: typeof buttonShape === 'string' && buttonShape.trim() ? buttonShape.trim() : restaurant.brandConfig?.buttonShape || 'Rounded',
      tagline: typeof tagline === 'string' ? tagline.trim() : restaurant.brandConfig?.tagline || ''
    };
    await restaurant.save();
    return res.json(restaurant.brandConfig);
  } catch (error) {
    return next(error);
  }
});

router.put('/me/ai', requireAuth, async (req, res, next) => {
  try {
    const { persona, tone, customQuestions, enabled } = req.body;
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    restaurant.aiConfig = {
      persona: typeof persona === 'string' && persona.trim() ? persona.trim() : restaurant.aiConfig?.persona || 'Chef hat',
      tone: typeof tone === 'string' && tone.trim() ? tone.trim() : restaurant.aiConfig?.tone || 'Warm & Helpful',
      customQuestions: Array.isArray(customQuestions) ? customQuestions.map((q) => String(q).trim()).filter(Boolean) : (restaurant.aiConfig?.customQuestions || []),
      enabled: typeof enabled === 'boolean' ? enabled : (restaurant.aiConfig?.enabled ?? true)
    };
    await restaurant.save();
    return res.json(restaurant.aiConfig);
  } catch (error) {
    return next(error);
  }
});

router.put('/me/games', requireAuth, async (req, res, next) => {
  try {
    const { triviaPoints, reelPoints, triviaEnabled, reelsEnabled } = req.body;
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    restaurant.gamesConfig = {
      triviaPoints: Number.isFinite(Number(triviaPoints)) ? Number(triviaPoints) : (restaurant.gamesConfig?.triviaPoints ?? 200),
      reelPoints: Number.isFinite(Number(reelPoints)) ? Number(reelPoints) : (restaurant.gamesConfig?.reelPoints ?? 5),
      triviaEnabled: typeof triviaEnabled === 'boolean' ? triviaEnabled : (restaurant.gamesConfig?.triviaEnabled ?? true),
      reelsEnabled: typeof reelsEnabled === 'boolean' ? reelsEnabled : (restaurant.gamesConfig?.reelsEnabled ?? true)
    };
    await restaurant.save();
    return res.json(restaurant.gamesConfig);
  } catch (error) {
    return next(error);
  }
});

router.put('/me/subscription', requireAuth, async (req, res, next) => {
  try {
    const { plan, status } = req.body;
    const validPlans = ['Basic', 'Pro', 'Premium'];
    const validStatuses = ['active', 'cancelled'];
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    restaurant.subscription = {
      plan: validPlans.includes(plan) ? plan : (restaurant.subscription?.plan || 'Pro'),
      status: validStatuses.includes(status) ? status : (restaurant.subscription?.status || 'active'),
      updatedAt: new Date()
    };
    await restaurant.save();
    return res.json(restaurant.subscription);
  } catch (error) {
    return next(error);
  }
});

router.get('/me/qr', requireAuth, async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.auth.restaurantId).lean();
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    return res.json(restaurant.qrLocations || []);
  } catch (error) {
    return next(error);
  }
});

router.post('/me/qr', requireAuth, async (req, res, next) => {
  try {
    const { label, tableCode, frameStyle } = req.body;
    if (typeof label !== 'string' || !label.trim()) return res.status(400).json({ message: 'QR location label is required' });
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const code = (typeof tableCode === 'string' && tableCode.trim()) ? tableCode.trim() : `QR-${Date.now().toString().slice(-5)}`;
    restaurant.qrLocations.push({ label: label.trim(), tableCode: code, frameStyle: frameStyle || 'Simple', active: true });
    await restaurant.save();
    return res.status(201).json(restaurant.qrLocations[restaurant.qrLocations.length - 1]);
  } catch (error) {
    return next(error);
  }
});

router.patch('/me/qr/:qrId', requireAuth, async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const qr = restaurant.qrLocations.id(req.params.qrId);
    if (!qr) return res.status(404).json({ message: 'QR location not found' });
    if (typeof req.body.label === 'string' && req.body.label.trim()) qr.label = req.body.label.trim();
    if (typeof req.body.frameStyle === 'string') qr.frameStyle = req.body.frameStyle;
    if (typeof req.body.active === 'boolean') qr.active = req.body.active;
    if (req.body.regenerate) qr.tableCode = `QR-${Date.now().toString().slice(-5)}`;
    await restaurant.save();
    return res.json(qr);
  } catch (error) {
    return next(error);
  }
});

router.delete('/me/qr/:qrId', requireAuth, async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.auth.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const qr = restaurant.qrLocations.id(req.params.qrId);
    if (!qr) return res.status(404).json({ message: 'QR location not found' });
    qr.deleteOne();
    await restaurant.save();
    return res.json({ message: 'QR location deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

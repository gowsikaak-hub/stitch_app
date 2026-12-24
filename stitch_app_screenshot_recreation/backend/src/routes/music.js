const express = require('express');
const mongoose = require('mongoose');
const Song = require('../models/Song');
const SongRequest = require('../models/SongRequest');
const requireAuth = require('../middleware/auth');
const { requireTable, publicRestaurant } = require('../middleware/table');

const router = express.Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/songs', requireTable, async (req, res, next) => {
  try {
    const filter = { restaurant: req.restaurant._id, approved: true };
    if (req.query.search) {
      const search = escapeRegex(req.query.search);
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { artist: new RegExp(search, 'i') },
        { language: new RegExp(search, 'i') }
      ];
    }
    if (req.query.mood) filter.moods = new RegExp(`^${req.query.mood}$`, 'i');
    if (req.query.climate) filter.climates = new RegExp(`^${req.query.climate}$`, 'i');
    const songs = await Song.find(filter).sort({ language: 1, title: 1 }).lean();
    return res.json({ restaurant: publicRestaurant(req.restaurant), songs });
  } catch (error) {
    return next(error);
  }
});

router.post('/requests', requireTable, async (req, res, next) => {
  try {
    const { title, artist, note, mood, climate } = req.body;
    if (typeof title !== 'string' || title.trim().length < 1 || title.trim().length > 200) {
      return res.status(400).json({ message: 'Song title is required' });
    }
    const request = await SongRequest.create({ restaurant: req.restaurant._id, table: req.table.label, title, artist, note, mood, climate });
    return res.status(201).json(request);
  } catch (error) {
    return next(error);
  }
});

router.get('/requests', requireAuth, async (req, res, next) => {
  try {
    return res.json(await SongRequest.find({ restaurant: req.auth.restaurantId }).sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
});

router.post('/songs', requireAuth, async (req, res, next) => {
  try {
    const { title, artist, language, moods, climates } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof language !== 'string' || !language.trim()) {
      return res.status(400).json({ message: 'Song title and language are required' });
    }
    const song = await Song.create({ restaurant: req.auth.restaurantId, title, artist, language, moods, climates });
    return res.status(201).json(song);
  } catch (error) {
    return next(error);
  }
});

router.patch('/requests/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid request id' });
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected', 'played'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updated = await SongRequest.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.auth.restaurantId },
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Song request not found' });
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/requests/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid request id' });
    const deleted = await SongRequest.findOneAndDelete({ _id: req.params.id, restaurant: req.auth.restaurantId });
    if (!deleted) return res.status(404).json({ message: 'Song request not found' });
    return res.json({ message: 'Song request deleted' });
  } catch (error) {
    return next(error);
  }
});

router.post('/requests/:id/vote', requireTable, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid request id' });
    const updated = await SongRequest.findOneAndUpdate({ _id: req.params.id, restaurant: req.restaurant._id }, { $inc: { votes: 1 } }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Song request not found' });
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/songs/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid song id' });
    const deleted = await Song.findOneAndDelete({ _id: req.params.id, restaurant: req.auth.restaurantId });
    if (!deleted) return res.status(404).json({ message: 'Song not found' });
    return res.json({ message: 'Song deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

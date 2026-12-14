const mongoose = require('mongoose');

const songSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    artist: { type: String, trim: true, maxlength: 150, default: '' },
    language: { type: String, required: true, trim: true, maxlength: 60 },
    moods: { type: [String], default: [] },
    climates: { type: [String], default: [] },
    approved: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Song', songSchema);

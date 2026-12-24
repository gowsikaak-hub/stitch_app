const mongoose = require('mongoose');

const songRequestSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    artist: { type: String, trim: true, maxlength: 150, default: '' },
    table: { type: String, trim: true, maxlength: 100, default: '' },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    mood: { type: String, trim: true, maxlength: 60, default: '' },
    climate: { type: String, trim: true, maxlength: 60, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'played'], default: 'pending' },
    votes: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SongRequest', songRequestSchema);

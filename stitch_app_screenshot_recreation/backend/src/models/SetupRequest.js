const mongoose = require('mongoose');

const setupRequestSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    logoUrl: { type: String, trim: true, maxlength: 2000, default: '' },
    menuFileName: { type: String, trim: true, maxlength: 255, default: '' },
    status: { type: String, enum: ['submitted', 'in_review', 'completed'], default: 'submitted' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SetupRequest', setupRequestSchema);

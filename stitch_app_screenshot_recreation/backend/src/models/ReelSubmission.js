const mongoose = require('mongoose');

const reelSubmissionSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    dishName: { type: String, required: true, trim: true, maxlength: 150 },
    caption: { type: String, trim: true, maxlength: 500, default: '' },
    mediaUrl: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    pointsAwarded: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReelSubmission', reelSubmissionSchema);

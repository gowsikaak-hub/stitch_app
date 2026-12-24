const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    type: { type: String, trim: true, maxlength: 100 },
    address: { type: String, trim: true, maxlength: 300 },
    phone: { type: String, trim: true, maxlength: 30 },
    contactEmail: { type: String, lowercase: true, trim: true, maxlength: 254 },
    logoUrl: { type: String, trim: true, maxlength: 2000 },
    brandConfig: {
      theme: { type: String, default: 'Burgundy Luxe' },
      buttonShape: { type: String, default: 'Rounded' },
      tagline: { type: String, default: '' }
    },
    aiConfig: {
      persona: { type: String, default: 'Chef hat' },
      tone: { type: String, default: 'Warm & Helpful' },
      customQuestions: { type: [String], default: ['Is it spicy?', 'Any nuts?', 'Gluten-free?'] },
      enabled: { type: Boolean, default: true }
    },
    gamesConfig: {
      triviaPoints: { type: Number, default: 200 },
      reelPoints: { type: Number, default: 5 },
      triviaEnabled: { type: Boolean, default: true },
      reelsEnabled: { type: Boolean, default: true }
    },
    subscription: {
      plan: { type: String, enum: ['Basic', 'Pro', 'Premium'], default: 'Pro' },
      status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
      updatedAt: { type: Date, default: Date.now }
    },
    qrLocations: {
      type: [{
        label: { type: String, required: true, trim: true, maxlength: 100 },
        tableCode: { type: String, required: true, trim: true, maxlength: 60, index: true },
        frameStyle: { type: String, default: 'Simple' },
        active: { type: Boolean, default: true }
      }],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Restaurant', restaurantSchema);

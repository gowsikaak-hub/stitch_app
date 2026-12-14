const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    imageUrl: { type: String, trim: true, maxlength: 2000, default: '' },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    classification: { type: String, enum: ['Vegetarian', 'Non-vegetarian'], default: 'Vegetarian' },
    ingredients: { type: [String], default: [] },
    preparationNotes: { type: String, trim: true, maxlength: 1000, default: '' },
    spiceLevel: { type: String, enum: ['Not applicable', 'Mild', 'Medium', 'Hot'], default: 'Not applicable' },
    allergens: { type: [String], default: [] },
    verificationStatus: {
      type: String,
      enum: ['verified', 'incomplete', 'requires_confirmation'],
      default: 'incomplete'
    },
    available: { type: Boolean, default: true },
    rewardOption: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Dish', dishSchema);

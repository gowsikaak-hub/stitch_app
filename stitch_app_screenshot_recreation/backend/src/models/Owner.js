const mongoose = require('mongoose');

const ownerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    // Set only by src/make-admin.js; no API route accepts it.
    role: { type: String, enum: ['owner', 'admin'], default: 'owner' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Owner', ownerSchema);

const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const { isQrCode } = require('../utils/qrCodes');

// Finds the restaurant a customer is looking at: from the QR code they scanned, the restaurant they picked,
// or the only one there is. It never guesses between several, because the wrong one means the wrong allergens.
async function requireTable(req, res, next) {
  try {
    const code = req.get('X-Table-Code');
    if (code) {
      req.restaurant = isQrCode(code)
        ? await Restaurant.findOne({ qrLocations: { $elemMatch: { tableCode: code, active: true } } }).lean()
        : null;
      if (!req.restaurant) {
        return res.status(404).json({ code: 'QR_NOT_ACTIVE', message: 'This QR code is no longer active' });
      }
      req.table = req.restaurant.qrLocations.find((location) => location.tableCode === code).label;
      return next();
    }
    const id = req.get('X-Restaurant-Id');
    const matches = mongoose.isValidObjectId(id)
      ? await Restaurant.find({ _id: id }).lean()
      : await Restaurant.find().limit(2).lean();
    if (matches.length !== 1) {
      return res.status(404).json({ code: 'CHOOSE_RESTAURANT', message: 'Please choose a restaurant' });
    }
    [req.restaurant] = matches;
    req.table = '';
    return next();
  } catch (error) {
    return next(error);
  }
}

// Customers must not receive the full record: it holds every table's code and the owner's settings.
function publicRestaurant(restaurant) {
  return {
    name: restaurant.name,
    type: restaurant.type || '',
    address: restaurant.address || '',
    phone: restaurant.phone || '',
    logoUrl: restaurant.logoUrl || '',
    tagline: restaurant.brandConfig?.tagline || ''
  };
}

module.exports = { requireTable, publicRestaurant };

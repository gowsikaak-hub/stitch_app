const Restaurant = require('../models/Restaurant');
const { isQrCode } = require('../utils/qrCodes');

// The only way a customer request selects a restaurant: the code from the QR they scanned.
// There is deliberately no default, because the wrong restaurant means the wrong allergens.
async function requireTable(req, res, next) {
  try {
    const code = req.get('X-Table-Code');
    const restaurant = isQrCode(code)
      ? await Restaurant.findOne({ qrLocations: { $elemMatch: { tableCode: code, active: true } } }).lean()
      : null;
    if (!restaurant) {
      return res.status(404).json({ code: 'SCAN_REQUIRED', message: 'Please scan the QR code at your table' });
    }
    req.restaurant = restaurant;
    req.table = restaurant.qrLocations.find((location) => location.tableCode === code);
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

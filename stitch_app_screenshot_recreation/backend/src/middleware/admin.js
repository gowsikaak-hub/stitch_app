const Owner = require('../models/Owner');
const requireAuth = require('./auth');

// The role is read from the database on every request, so removing it takes effect immediately.
async function checkAdminRole(req, res, next) {
  try {
    if (await Owner.exists({ _id: req.auth.ownerId, role: 'admin' })) return next();
    return res.status(403).json({ message: 'Administrator access required' });
  } catch (error) {
    return next(error);
  }
}

module.exports = [requireAuth, checkAdminRole];

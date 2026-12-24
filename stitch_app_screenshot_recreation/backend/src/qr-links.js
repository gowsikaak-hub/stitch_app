// Prints the scan link of every QR location, first replacing any old short code with a safe random one:
//   npm run qr-links                          (links for http://localhost:<PORT>)
//   npm run qr-links -- https://your-site     (links for the live site)
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDatabase = require('./config/db');
const Restaurant = require('./models/Restaurant');
const { createQrCode, isQrCode } = require('./utils/qrCodes');

async function printLinks() {
  const site = (process.argv[2] || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');
  await connectDatabase();
  for (const restaurant of await Restaurant.find().sort({ createdAt: 1 })) {
    const old = restaurant.qrLocations.filter((location) => !isQrCode(location.tableCode));
    old.forEach((location) => { location.tableCode = createQrCode(); });
    if (old.length) await restaurant.save();
    console.log(`\n${restaurant.name}${old.length ? ` (${old.length} old codes replaced)` : ''}`);
    if (!restaurant.qrLocations.length) console.log('  No QR locations yet');
    restaurant.qrLocations.forEach((location) => {
      console.log(`  ${location.label}${location.active ? '' : ' (disabled)'}: ${site}/q/${location.tableCode}`);
    });
  }
}

printLinks()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

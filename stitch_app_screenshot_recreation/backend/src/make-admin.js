// Gives an existing account administrator access: npm run make-admin -- someone@example.com
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDatabase = require('./config/db');
const Owner = require('./models/Owner');

async function makeAdmin() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email) throw new Error('Pass the account email, for example: npm run make-admin -- someone@example.com');
  await connectDatabase();
  const owner = await Owner.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
  if (!owner) throw new Error(`No account found for ${email}`);
  console.log(`${owner.email} is now an administrator`);
}

makeAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

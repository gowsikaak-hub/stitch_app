// Copies the restaurant, dishes, songs and owner login from this computer to an empty live database:
// npm run copy-to-live
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const readline = require('readline');
const { Writable } = require('stream');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { validateEmail } = require('./utils/validation');

const LOCAL_ADDRESS = /^mongodb:\/\/(127\.0\.0\.1|localhost|\[::1\])[:/]/;

let hidden = false;
const prompt = readline.createInterface({
  input: process.stdin,
  output: new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    }
  }),
  terminal: true
});
// Ctrl+C or a closed terminal stops the copy; nothing is written before the final "yes".
prompt.on('close', () => {
  if (!finished) process.exit(1);
});
let finished = false;

function ask(question) {
  return new Promise((resolve) => prompt.question(question, (answer) => resolve(answer.trim())));
}

function askHidden(question) {
  process.stdout.write(question);
  hidden = true;
  return new Promise((resolve) => prompt.question('', (answer) => {
    hidden = false;
    process.stdout.write('\n');
    resolve(answer.trim());
  }));
}

function liveDatabaseName(address) {
  if (!/^mongodb(\+srv)?:\/\//.test(address)) throw new Error('The address must start with mongodb+srv:// or mongodb://');
  if (LOCAL_ADDRESS.test(address)) throw new Error('That is a database on this computer, not the live one');
  if (/[<>]/.test(address)) throw new Error('Replace <db_password> with the password, without the < and >');
  // Without a name MongoDB silently uses "test", which the live site does not read.
  const name = address.replace(/^mongodb(\+srv)?:\/\//, '').split('?')[0].split('/')[1];
  if (!name) throw new Error('The address has no database name. Add regal_dining after the last /, exactly as in Vercel');
  return name;
}

async function connect(address) {
  return mongoose.createConnection(address, { serverSelectionTimeoutMS: 10000 }).asPromise();
}

async function readLocalData(local) {
  const read = (name) => local.collection(name).find().toArray();
  const [restaurants, owners, dishes, songs] = await Promise.all(['restaurants', 'owners', 'dishes', 'songs'].map(read));
  if (restaurants.length !== 1 || owners.length !== 1) {
    throw new Error(`This command copies one restaurant with one owner; this computer has ${restaurants.length} and ${owners.length}`);
  }
  const [restaurant] = restaurants;
  const belongs = (record) => record.restaurant.equals(restaurant._id);
  return { restaurant, owner: owners[0], dishes: dishes.filter(belongs), songs: songs.filter(belongs) };
}

async function requireEmpty(live, session) {
  for (const name of ['restaurants', 'owners', 'dishes', 'songs']) {
    if (await live.collection(name).findOne({}, { session })) {
      throw new Error(`The live database already has ${name}. Nothing was changed`);
    }
  }
}

async function chooseLogin(owner) {
  const email = ((await ask(`Owner login email [${owner.email}]: `)) || owner.email).toLowerCase();
  if (!validateEmail(email)) throw new Error('That is not a valid email address');
  const password = await askHidden('New owner password, 8-128 characters (typing stays hidden): ');
  if (password.length < 8 || password.length > 128) throw new Error('The password must be 8-128 characters');
  if (await bcrypt.compare(password, owner.passwordHash)) throw new Error('Choose a different password: the current one is public in the README');
  if (await askHidden('Type the new password again: ') !== password) throw new Error('The passwords do not match');
  return { email, passwordHash: await bcrypt.hash(password, 12) };
}

async function copyToLive() {
  if (!LOCAL_ADDRESS.test(process.env.MONGODB_URI || '')) throw new Error('MONGODB_URI in backend/.env must be the database on this computer');
  const connections = [];
  try {
    const local = await connect(process.env.MONGODB_URI);
    connections.push(local);
    const { restaurant, owner, dishes, songs } = await readLocalData(local);

    const address = await askHidden('Paste the live MongoDB address, the same one as in Vercel (it stays hidden): ');
    const databaseName = liveDatabaseName(address);
    console.log('Connecting...');
    const live = await connect(address);
    connections.push(live);
    await requireEmpty(live);

    console.log(`\nReady to copy to "${databaseName}" on ${live.host}:`);
    console.log(`  ${restaurant.name}, ${dishes.length} dishes, ${songs.length} songs, 1 owner login`);
    console.log('\nCustomers will see these allergens. Check that they are correct:');
    dishes.forEach((dish) => {
      console.log(`  ${dish.name}: ${dish.allergens.join(', ') || 'none listed'} (${dish.verificationStatus})`);
    });
    console.log('');

    const login = await chooseLogin(owner);
    if ((await ask('Copy this to the live site? Type yes: ')).toLowerCase() !== 'yes') throw new Error('Stopped. Nothing was changed');

    const liveRestaurant = { ...restaurant };
    if (restaurant.contactEmail === owner.email) liveRestaurant.contactEmail = login.email;
    // All or nothing: a failure part-way leaves the live database empty.
    await live.transaction(async (session) => {
      await requireEmpty(live, session);
      await live.collection('restaurants').insertOne(liveRestaurant, { session });
      await live.collection('owners').insertOne({ ...owner, ...login }, { session });
      if (dishes.length) await live.collection('dishes').insertMany(dishes, { session });
      if (songs.length) await live.collection('songs').insertMany(songs, { session });
    });
    console.log(`\nDone. ${dishes.length} dishes are on the live site. Log in there as ${login.email}`);
  } finally {
    await Promise.all(connections.map((connection) => connection.close()));
  }
}

function explain(error) {
  if (/auth/i.test(error.message)) return 'MongoDB did not accept the username or password in that address';
  if (/unescaped/i.test(error.message)) return 'The password in that address has a symbol. Use only letters and numbers';
  if (error.name === 'MongooseServerSelectionError' || /querySrv|ENOTFOUND/.test(error.message)) {
    return `Could not reach that database. Check the address, and Network Access in Atlas (${error.message.slice(0, 120)})`;
  }
  return error.message;
}

copyToLive()
  .catch((error) => {
    console.error(`\n${explain(error)}`);
    process.exitCode = 1;
  })
  .finally(() => {
    finished = true;
    prompt.close();
  });

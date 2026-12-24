// Starts this project's own local MongoDB if it isn't running. `npm run dev` and `npm start` call it first.
//   npm run db        start it
//   npm run db:stop   stop it
// Does nothing when MONGODB_URI points to a hosted database such as Atlas.
const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const DATA_DIRECTORY = path.resolve(__dirname, '..', '..', '..', '.mongodb-data');
const uri = process.env.MONGODB_URI || '';
const local = uri.match(/^mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::(\d+))?(?:\/|$)/);
const port = (local && local[1]) || '27017';

function isRunning() {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port: Number(port) });
    socket.setTimeout(1000);
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('timeout', () => { socket.destroy(); resolve(false); });
    socket.once('error', () => resolve(false));
  });
}

async function start() {
  if (await isRunning()) {
    console.log(`Database already running on port ${port}`);
    return;
  }
  const program = process.env.MONGOD_PATH;
  if (!program || !fs.existsSync(program)) {
    throw new Error(`No database is running on port ${port}. Start MongoDB, or set MONGOD_PATH in backend/.env to your mongod program.`);
  }
  fs.mkdirSync(DATA_DIRECTORY, { recursive: true });
  const logPath = path.join(DATA_DIRECTORY, 'mongod.log');
  const child = spawn(program, ['--dbpath', DATA_DIRECTORY, '--bind_ip', '127.0.0.1', '--port', port, '--logpath', logPath, '--logappend'], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true
  });
  let failed = false;
  child.once('error', () => { failed = true; });
  child.once('exit', () => { failed = true; });
  child.unref();
  for (let attempt = 0; attempt < 120 && !failed; attempt += 1) {
    if (await isRunning()) {
      console.log(`Database started on port ${port}`);
      return;
    }
    await new Promise((resolve) => { setTimeout(resolve, 250); });
  }
  throw new Error(`The database did not start. See ${logPath}`);
}

async function stop() {
  if (!(await isRunning())) {
    console.log('Database is not running');
    return;
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  // Shutting down closes the connection, so an error here is expected; the port check decides.
  await mongoose.connection.db.admin().command({ shutdown: 1 }).catch(() => {});
  await mongoose.disconnect().catch(() => {});
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (!(await isRunning())) {
      console.log('Database stopped');
      return;
    }
    await new Promise((resolve) => { setTimeout(resolve, 250); });
  }
  throw new Error('The database is still running');
}

if (local) {
  (process.argv[2] === 'stop' ? stop() : start())
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error.message);
      process.exit(1);
    });
} else {
  console.log('MONGODB_URI is not a local database: nothing to start or stop');
}

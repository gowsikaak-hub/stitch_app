require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDatabase = require('./config/db');
const Owner = require('./models/Owner');
const { createQrCode } = require('./utils/qrCodes');
const Restaurant = require('./models/Restaurant');
const Dish = require('./models/Dish');
const Song = require('./models/Song');
const SongRequest = require('./models/SongRequest');
const ReelSubmission = require('./models/ReelSubmission');
const SetupRequest = require('./models/SetupRequest');

const DEFAULT_OWNER = {
  name: 'Demo Owner',
  email: 'owner@test.com',
  password: 'Test@1234'
};

const DEFAULT_RESTAURANT = {
  name: 'Regal Dining',
  type: 'Modern Indian Dining',
  address: '1 Garden Road, Chennai',
  phone: '+91 90000 00000',
  contactEmail: 'owner@test.com',
  logoUrl: ''
};

const SAMPLE_QR_LOCATIONS = [
  { label: 'Main Dining - Table 1', frameStyle: 'Table tent' },
  { label: 'Patio - Table 4', frameStyle: 'Simple' }
];

const SAMPLE_DISHES = [
  {
    name: 'Paneer Tikka',
    description: 'Char-grilled cottage cheese cubes marinated in hung curd, Kashmiri chili, and roasted cumin.',
    price: 320,
    category: 'Starters',
    classification: 'Vegetarian',
    ingredients: ['Paneer', 'Yogurt', 'Kashmiri chili', 'Ginger', 'Garlic', 'Bell peppers'],
    preparationNotes: 'Cooked in clay tandoor; brushed with ghee.',
    spiceLevel: 'Medium',
    allergens: ['Milk'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: true
  },
  {
    name: 'Crispy Corn & Pepper',
    description: 'Golden sweet corn kernels tossed with cracked black pepper, spring onions, and curry leaves.',
    price: 240,
    category: 'Starters',
    classification: 'Vegetarian',
    ingredients: ['Sweet corn', 'Cornflour', 'Black pepper', 'Spring onion', 'Curry leaves'],
    preparationNotes: 'Deep-fried in refined sunflower oil.',
    spiceLevel: 'Mild',
    allergens: [],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
  {
    name: 'Chicken 65',
    description: 'South Indian spiced boneless chicken bites tempered with mustard seeds and curry leaves.',
    price: 340,
    category: 'Starters',
    classification: 'Non-vegetarian',
    ingredients: ['Chicken', 'Rice flour', 'Curry leaves', 'Red chili', 'Garlic'],
    preparationNotes: 'Contains trace gluten from spice blend.',
    spiceLevel: 'Hot',
    allergens: ['Gluten'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
  {
    name: 'Butter Chicken',
    description: 'Tandoori chicken simmered in a velvety tomato, butter, and fenugreek gravy.',
    price: 420,
    category: 'Mains',
    classification: 'Non-vegetarian',
    ingredients: ['Chicken', 'Tomato', 'Butter', 'Cream', 'Cashew paste', 'Kasuri methi'],
    preparationNotes: 'Finished with fresh cream and cashew puree.',
    spiceLevel: 'Mild',
    allergens: ['Milk', 'Tree nuts'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
  {
    name: 'Dal Makhani',
    description: 'Slow-simmered black lentils finished overnight with butter, cream, and roasted garlic.',
    price: 310,
    category: 'Mains',
    classification: 'Vegetarian',
    ingredients: ['Black urad dal', 'Tomato puree', 'Butter', 'Cream', 'Ginger'],
    preparationNotes: 'Simmered for 12 hours on low heat.',
    spiceLevel: 'Mild',
    allergens: ['Milk'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
  {
    name: 'Palak Paneer',
    description: 'Fresh cottage cheese cubes folded into tempered spinach puree with toasted cumin.',
    price: 330,
    category: 'Mains',
    classification: 'Vegetarian',
    ingredients: ['Spinach', 'Paneer', 'Garlic', 'Cumin', 'Cream'],
    preparationNotes: 'Nut-free preparation.',
    spiceLevel: 'Mild',
    allergens: ['Milk'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
  {
    name: 'Garlic Naan',
    description: 'Hand-stretched leavened flatbread topped with roasted garlic, coriander, and butter.',
    price: 95,
    category: 'Breads',
    classification: 'Vegetarian',
    ingredients: ['Refined wheat flour', 'Yogurt', 'Garlic', 'Butter', 'Coriander'],
    preparationNotes: 'Baked in clay tandoor.',
    spiceLevel: 'Not applicable',
    allergens: ['Gluten', 'Milk'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: true
  },
  {
    name: 'Tandoori Roti',
    description: 'Whole wheat flatbread baked crisp on the inner walls of the tandoor.',
    price: 60,
    category: 'Breads',
    classification: 'Vegetarian',
    ingredients: ['Whole wheat flour', 'Water', 'Salt'],
    preparationNotes: 'Vegan unless brushed with butter on request.',
    spiceLevel: 'Not applicable',
    allergens: ['Gluten'],
    verificationStatus: 'verified',
    available: true,
    rewardOption: false
  },
];

const SAMPLE_SONGS = [
  { title: 'Kun Faya Kun', artist: 'A.R. Rahman', language: 'Hindi', moods: ['calm', 'peaceful'], climates: ['rainy', 'evening'], approved: true },
  { title: 'Ilahi', artist: 'Arijit Singh', language: 'Hindi', moods: ['happy', 'upbeat'], climates: ['warm', 'sunny'], approved: true },
  { title: 'Munbe Vaa', artist: 'Shreya Ghoshal', language: 'Tamil', moods: ['calm', 'romantic'], climates: ['rainy', 'cool'], approved: true },
  { title: 'Vaseegara', artist: 'Bombay Jayashri', language: 'Tamil', moods: ['calm', 'romantic'], climates: ['rainy', 'evening'], approved: true },
  { title: 'Vienna', artist: 'Billy Joel', language: 'English', moods: ['calm', 'warm'], climates: ['cool', 'evening'], approved: true },
  { title: 'Put Your Records On', artist: 'Corinne Bailey Rae', language: 'English', moods: ['happy', 'calm'], climates: ['warm', 'sunny'], approved: true },
  { title: 'Evening Raga Acoustic', artist: 'Anoushka Shankar', language: 'Instrumental', moods: ['calm'], climates: ['rainy', 'evening'], approved: true }
];

const SAMPLE_REQUESTS = [
  { title: 'Kesariya', artist: 'Arijit Singh', note: 'Table 4 birthday celebration', mood: 'happy', climate: 'evening', status: 'pending', votes: 3 },
  { title: 'Nenjukkul Peidhidum', artist: 'Harris Jayaraj', note: 'Great for the rainy weather', mood: 'calm', climate: 'rainy', status: 'approved', votes: 5 }
];

async function seed() {
  await connectDatabase();

  let owner = await Owner.findOne({ email: DEFAULT_OWNER.email });
  let restaurant = owner ? await Restaurant.findById(owner.restaurant) : null;
  if (!restaurant) restaurant = new Restaurant(DEFAULT_RESTAURANT);
  else restaurant.set(DEFAULT_RESTAURANT);
  // Existing codes are kept: replacing them would stop printed QR codes from working.
  if (!restaurant.qrLocations.length) {
    restaurant.qrLocations = SAMPLE_QR_LOCATIONS.map((location) => ({ ...location, tableCode: createQrCode() }));
  }
  await restaurant.save();

  const passwordHash = await bcrypt.hash(DEFAULT_OWNER.password, 12);
  if (owner) {
    owner.name = DEFAULT_OWNER.name;
    owner.passwordHash = passwordHash;
    owner.restaurant = restaurant._id;
    await owner.save();
  } else {
    owner = await Owner.create({
      name: DEFAULT_OWNER.name,
      email: DEFAULT_OWNER.email,
      passwordHash,
      restaurant: restaurant._id
    });
  }

  for (const dish of SAMPLE_DISHES) {
    await Dish.findOneAndUpdate(
      { restaurant: restaurant._id, name: dish.name },
      { $set: dish, $setOnInsert: { restaurant: restaurant._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  for (const song of SAMPLE_SONGS) {
    await Song.findOneAndUpdate(
      { restaurant: restaurant._id, title: song.title },
      { $set: song, $setOnInsert: { restaurant: restaurant._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  const existingRequests = await SongRequest.countDocuments({ restaurant: restaurant._id });
  if (existingRequests === 0) {
    for (const reqItem of SAMPLE_REQUESTS) {
      await SongRequest.create({ ...reqItem, restaurant: restaurant._id });
    }
  }

  const existingReels = await ReelSubmission.countDocuments({ restaurant: restaurant._id });
  if (existingReels === 0) {
    await ReelSubmission.create([
      { restaurant: restaurant._id, dishName: 'Paneer Tikka', caption: 'Sizzling tandoori platter!', status: 'pending', pointsAwarded: 0 },
      { restaurant: restaurant._id, dishName: 'Garlic Naan', caption: 'Fresh from the tandoor', status: 'approved', pointsAwarded: 5 }
    ]);
  }

  const existingSetup = await SetupRequest.countDocuments({ restaurant: restaurant._id });
  if (existingSetup === 0) {
    await SetupRequest.create({
      restaurant: restaurant._id,
      notes: 'Initial menu digitization and allergen verification',
      menuFileName: 'regal_dining_menu.pdf',
      status: 'in_review'
    });
  }

  const [totalDishes, totalSongs, totalRequests, totalReels, totalSetup] = await Promise.all([
    Dish.countDocuments({ restaurant: restaurant._id }),
    Song.countDocuments({ restaurant: restaurant._id }),
    SongRequest.countDocuments({ restaurant: restaurant._id }),
    ReelSubmission.countDocuments({ restaurant: restaurant._id }),
    SetupRequest.countDocuments({ restaurant: restaurant._id })
  ]);

  console.log('Database seeded successfully:');
  console.log(`- Restaurant: ${restaurant.name} (${restaurant._id})`);
  console.log(`- Owner: ${owner.email}`);
  console.log(`- Sample dishes: ${SAMPLE_DISHES.length} across ${new Set(SAMPLE_DISHES.map((dish) => dish.category)).size} categories (${totalDishes} total)`);
  console.log(`- Songs: ${totalSongs} total`);
  console.log(`- SongRequests: ${totalRequests} total`);
  console.log(`- Reels: ${totalReels} total`);
  console.log(`- SetupRequests: ${totalSetup} total`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

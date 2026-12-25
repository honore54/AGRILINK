require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB Connected');
};

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: String, phone: String, location: String, bio: String,
  businessName: String, isVerified: Boolean, isActive: Boolean,
  rating: Number, totalReviews: Number, avatar: String, joinedAt: Date
}, { timestamps: true });
userSchema.pre('save', async function(next) {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
  next();
});

const productSchema = new mongoose.Schema({
  title: String, description: String, price: Number, originalPrice: Number,
  category: String, images: [String], seller: mongoose.Schema.Types.ObjectId,
  sellerRole: String, stock: Number, unit: String, location: String,
  isAvailable: Boolean, isApproved: Boolean, featured: Boolean,
  rating: Number, totalReviews: Number, totalSold: Number, tags: [String],
  deliveryInfo: String, views: Number
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);

const seed = async () => {
  await connectDB();

  // Clear existing
  await User.deleteMany({});
  await Product.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create users
  const users = [
    { name: 'Admin AgriLink', email: 'admin@agrilink.com', password: 'admin123', role: 'admin', location: 'Kigali, Rwanda', bio: 'Platform administrator', isVerified: true, isActive: true, rating: 5, totalReviews: 0, joinedAt: new Date() },
    { name: 'Jean Farmer', email: 'farmer@agrilink.com', password: 'farmer123', role: 'farmer', phone: '+250780000001', location: 'Musanze, Rwanda', bio: 'Experienced farmer with 10+ years growing maize, beans, and vegetables.', businessName: 'Jean Farm', isVerified: true, isActive: true, rating: 4.8, totalReviews: 23, joinedAt: new Date() },
    { name: 'Marie Seeds Co.', email: 'seller@agrilink.com', password: 'seller123', role: 'seed_seller', phone: '+250780000002', location: 'Kigali, Rwanda', bio: 'Premium seed distributor for East Africa.', businessName: 'Marie Seeds Co.', isVerified: true, isActive: true, rating: 4.9, totalReviews: 45, joinedAt: new Date() },
    { name: 'Agri Supply Ltd', email: 'supplier@agrilink.com', password: 'supplier123', role: 'supplier', phone: '+250780000003', location: 'Kigali, Rwanda', bio: 'Leading agricultural equipment supplier in Rwanda.', businessName: 'Agri Supply Ltd', isVerified: true, isActive: true, rating: 4.7, totalReviews: 31, joinedAt: new Date() },
    { name: 'Buyer David', email: 'buyer@agrilink.com', password: 'buyer123', role: 'buyer', phone: '+250780000004', location: 'Huye, Rwanda', bio: 'Agricultural buyer and distributor.', isVerified: true, isActive: true, rating: 4.5, totalReviews: 12, joinedAt: new Date() },
    { name: 'Alice Mukamana', email: 'alice@agrilink.com', password: 'alice123', role: 'farmer', phone: '+250780000005', location: 'Rwamagana, Rwanda', bio: 'Organic farmer specializing in vegetables and fruits.', businessName: 'Alice Organic Farm', isVerified: true, isActive: true, rating: 4.6, totalReviews: 18, joinedAt: new Date() },
    { name: 'Green Seeds Rwanda', email: 'greenSeeds@agrilink.com', password: 'green123', role: 'seed_seller', phone: '+250780000006', location: 'Rubavu, Rwanda', bio: 'Certified seed provider for Rwanda and East Africa.', businessName: 'Green Seeds Rwanda', isVerified: false, isActive: true, rating: 4.3, totalReviews: 9, joinedAt: new Date() },
    { name: 'Samuel Buyer', email: 'samuel@agrilink.com', password: 'samuel123', role: 'buyer', phone: '+250780000007', location: 'Nyagatare, Rwanda', bio: 'Wholesale buyer for agricultural produce.', isVerified: true, isActive: true, rating: 4.4, totalReviews: 7, joinedAt: new Date() },
  ];

  const createdUsers = [];
  for (const u of users) {
    const user = new User(u);
    await user.save();
    createdUsers.push(user);
    console.log(`✅ User: ${u.name} (${u.role})`);
  }

  const farmer = createdUsers.find(u => u.role === 'farmer' && u.email === 'farmer@agrilink.com');
  const seedSeller = createdUsers.find(u => u.role === 'seed_seller' && u.email === 'seller@agrilink.com');
  const supplier = createdUsers.find(u => u.role === 'supplier');
  const alice = createdUsers.find(u => u.email === 'alice@agrilink.com');
  const greenSeeds = createdUsers.find(u => u.email === 'greenSeeds@agrilink.com');

  // Create products
  const products = [
    // Seeds
    { title: 'Hybrid Maize Seeds (5kg)', description: 'High-yield hybrid maize seeds suitable for East African climate. Germination rate 95%+. Drought-resistant variety perfect for both wet and dry seasons. Expected yield: 5-8 tonnes per hectare.', price: 24.99, originalPrice: 32.00, category: 'seeds', seller: seedSeller._id, sellerRole: 'seed_seller', stock: 200, unit: 'kg', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.8, totalReviews: 34, totalSold: 156, tags: ['maize','hybrid','drought-resistant','high-yield'], deliveryInfo: 'Ships within 24hrs. Free delivery Kigali.', views: 892, images: [] },
    { title: 'Organic Tomato Seeds (Premium)', description: 'Certified organic heirloom tomato seeds. Non-GMO, open-pollinated. Excellent disease resistance. Can be saved for next season. Produces large, flavorful fruits 70-80 days to maturity.', price: 8.99, originalPrice: 0, category: 'seeds', seller: seedSeller._id, sellerRole: 'seed_seller', stock: 500, unit: 'piece', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.9, totalReviews: 28, totalSold: 203, tags: ['tomato','organic','non-gmo','heirloom'], deliveryInfo: 'Ships in 48hrs nationwide.', views: 1204, images: [] },
    { title: 'Bean Seeds Variety Pack (Rwanda Red)', description: 'Popular Rwanda Red climbing beans. High-protein variety ideal for home gardens and commercial farming. Nitrogen-fixing plant that improves soil health. 90-day crop cycle.', price: 12.50, originalPrice: 16.00, category: 'seeds', seller: greenSeeds._id, sellerRole: 'seed_seller', stock: 300, unit: 'kg', location: 'Rubavu, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.5, totalReviews: 19, totalSold: 87, tags: ['beans','climbing','protein-rich','Rwanda'], deliveryInfo: '3-5 day delivery.', views: 445, images: [] },
    { title: 'Watermelon Seeds (Crimson Sweet)', description: 'Crimson Sweet watermelon seeds for commercial farming. Large fruit variety 18-25lbs. High sugar content and excellent shelf life. Perfect for warm climates.', price: 15.00, originalPrice: 0, category: 'seeds', seller: seedSeller._id, sellerRole: 'seed_seller', stock: 150, unit: 'piece', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.6, totalReviews: 11, totalSold: 44, tags: ['watermelon','sweet','commercial'], deliveryInfo: 'Ships within 24hrs.', views: 320, images: [] },
    // Fertilizers
    { title: 'NPK 17-17-17 Fertilizer (50kg)', description: 'Balanced NPK fertilizer for general crop nutrition. Boosts vegetative growth, flowering and fruiting. Suitable for maize, beans, vegetables and most crops. Fast-acting granular formula.', price: 45.00, originalPrice: 55.00, category: 'fertilizers', seller: supplier._id, sellerRole: 'supplier', stock: 80, unit: 'kg', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.7, totalReviews: 42, totalSold: 198, tags: ['NPK','balanced','granular','all-crops'], deliveryInfo: 'Free delivery on orders over $40.', views: 765, images: [] },
    { title: 'Organic Compost (25kg bag)', description: 'Rich organic compost from composted plant materials and animal manure. Improves soil structure, water retention and microbial activity. Suitable for all plants, vegetables and fruit trees.', price: 18.00, originalPrice: 0, category: 'fertilizers', seller: farmer._id, sellerRole: 'farmer', stock: 60, unit: 'kg', location: 'Musanze, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.8, totalReviews: 15, totalSold: 67, tags: ['organic','compost','soil-health','natural'], deliveryInfo: 'Local delivery Musanze. Arrange shipping.', views: 398, images: [] },
    { title: 'Urea Fertilizer 46% N (50kg)', description: 'High nitrogen urea for leafy crop growth and vegetative stage boosting. Fast-acting nitrogen source. Ideal for maize, wheat, rice and leafy vegetables. Apply 2-4 weeks after planting.', price: 52.00, originalPrice: 60.00, category: 'fertilizers', seller: supplier._id, sellerRole: 'supplier', stock: 120, unit: 'kg', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.5, totalReviews: 22, totalSold: 134, tags: ['urea','nitrogen','maize','high-nitrogen'], deliveryInfo: 'Ships in 24-48hrs.', views: 567, images: [] },
    // Equipment
    { title: 'Hand Sprayer 16L Backpack', description: 'Heavy-duty 16L backpack sprayer with adjustable nozzle. Comfortable padded straps. Suitable for pesticides, herbicides and foliar feeding. Pressure gauge included. 3-year warranty.', price: 89.99, originalPrice: 120.00, category: 'equipment', seller: supplier._id, sellerRole: 'supplier', stock: 35, unit: 'piece', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.6, totalReviews: 38, totalSold: 112, tags: ['sprayer','backpack','pesticide','16L'], deliveryInfo: 'Ships in 2-3 days. Nationwide.', views: 634, images: [] },
    { title: 'Garden Tool Set (5 Piece)', description: 'Professional 5-piece garden tool set including hoe, rake, trowel, hand fork and weeder. Stainless steel heads with ergonomic wooden handles. Rust-resistant and durable.', price: 35.00, originalPrice: 50.00, category: 'tools', seller: supplier._id, sellerRole: 'supplier', stock: 50, unit: 'set', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.4, totalReviews: 26, totalSold: 78, tags: ['tools','garden','hoe','rake'], deliveryInfo: 'Free delivery in Kigali.', views: 412, images: [] },
    { title: 'Irrigation Drip Kit (0.5 Acre)', description: 'Complete drip irrigation system for 0.5 acre farm. Includes main pipes, drip lines, emitters, filter and pressure regulator. Water-saving up to 60% vs flood irrigation. Easy DIY installation.', price: 185.00, originalPrice: 220.00, category: 'equipment', seller: supplier._id, sellerRole: 'supplier', stock: 20, unit: 'set', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.9, totalReviews: 16, totalSold: 29, tags: ['irrigation','drip','water-saving','kit'], deliveryInfo: 'Delivery 3-5 days. Installation guide included.', views: 987, images: [] },
    // Produce
    { title: 'Fresh Organic Avocados (20kg)', description: 'Freshly harvested Hass avocados from organic farm in Musanze. Rich in healthy fats, vitamins and minerals. Perfect for export or local markets. Available weekly in season.', price: 28.00, originalPrice: 0, category: 'produce', seller: farmer._id, sellerRole: 'farmer', stock: 100, unit: 'kg', location: 'Musanze, Rwanda', isAvailable: true, isApproved: true, featured: true, rating: 4.9, totalReviews: 31, totalSold: 245, tags: ['avocado','organic','fresh','Hass'], deliveryInfo: 'Harvest to delivery in 24hrs. Local only.', views: 1102, images: [] },
    { title: 'Irish Potatoes (50kg Bag)', description: 'Premium quality Irish potatoes from high-altitude farms in Northern Rwanda. Clean, graded and ready for market. Sweet flavor, firm texture. Good for chips, boiling and roasting.', price: 22.00, originalPrice: 28.00, category: 'produce', seller: alice._id, sellerRole: 'farmer', stock: 200, unit: 'kg', location: 'Rwamagana, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.7, totalReviews: 44, totalSold: 389, tags: ['potatoes','Irish','premium','fresh'], deliveryInfo: '24-48 hour delivery. Bulk discounts available.', views: 823, images: [] },
    { title: 'Organic Honey (2kg Jar)', description: 'Pure raw organic honey from bee farms in Nyungwe Forest area. Unprocessed, no additives. Rich in antioxidants and natural enzymes. Dark amber color with complex flavors. Lab tested & certified.', price: 32.00, originalPrice: 0, category: 'produce', seller: farmer._id, sellerRole: 'farmer', stock: 40, unit: 'piece', location: 'Musanze, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 5.0, totalReviews: 22, totalSold: 67, tags: ['honey','organic','raw','Nyungwe'], deliveryInfo: 'Ships nationwide. Secure packaging.', views: 554, images: [] },
    // Pesticides
    { title: 'Bio-Pesticide Neem Oil Spray (1L)', description: 'Organic neem oil pesticide effective against aphids, whiteflies, spider mites and other common pests. Safe for humans and beneficial insects when used correctly. OMRI certified for organic farming.', price: 14.50, originalPrice: 18.00, category: 'pesticides', seller: supplier._id, sellerRole: 'supplier', stock: 75, unit: 'liter', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.5, totalReviews: 17, totalSold: 89, tags: ['neem','organic','bio-pesticide','safe'], deliveryInfo: 'Ships in 24hrs.', views: 287, images: [] },
    { title: 'Fungicide - Ridomil Gold (500g)', description: 'Systemic fungicide for control of soil-borne and foliar diseases in vegetables and potatoes. Controls late blight, damping-off and Pythium. Apply preventively for best results.', price: 28.00, originalPrice: 0, category: 'pesticides', seller: supplier._id, sellerRole: 'supplier', stock: 45, unit: 'piece', location: 'Kigali, Rwanda', isAvailable: true, isApproved: true, featured: false, rating: 4.3, totalReviews: 14, totalSold: 56, tags: ['fungicide','blight','potato','vegetable'], deliveryInfo: 'Ships nationwide.', views: 198, images: [] },
  ];

  for (const p of products) {
    const product = new Product(p);
    await product.save();
    console.log(`✅ Product: ${p.title}`);
  }

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Demo Login Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 Admin:       admin@agrilink.com    / admin123');
  console.log('👨‍🌾 Farmer:      farmer@agrilink.com   / farmer123');
  console.log('🌱 Seed Seller: seller@agrilink.com   / seller123');
  console.log('🚜 Supplier:    supplier@agrilink.com / supplier123');
  console.log('🛒 Buyer:       buyer@agrilink.com    / buyer123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  mongoose.disconnect();
};

seed().catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });

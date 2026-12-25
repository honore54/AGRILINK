const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, default: 0 },
  category: {
    type: String,
    required: true,
    enum: ['seeds', 'fertilizers', 'pesticides', 'equipment', 'tools', 'produce', 'other']
  },
  subcategory: { type: String, default: '' },
  images: [{ type: String }],
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sellerRole: { type: String, enum: ['farmer', 'seed_seller', 'supplier'] },
  stock: { type: Number, required: true, min: 0, default: 0 },
  unit: { type: String, default: 'piece' },
  location: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  tags: [{ type: String }],
  deliveryInfo: { type: String, default: '' },
  views: { type: Number, default: 0 }
}, { timestamps: true });

productSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);

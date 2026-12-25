const supabase = require('../config/supabase');

exports.getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort, page = 1, limit = 12, seller } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('products')
      .select('*, users:seller_id(name, avatar, rating, role, business_name)', { count: 'exact' })
      .eq('is_available', true)
      .eq('is_approved', true);

    if (category && category !== 'all') query = query.eq('category', category);
    if (seller) query = query.eq('seller_id', seller);
    if (minPrice) query = query.gte('price', Number(minPrice));
    if (maxPrice) query = query.lte('price', Number(maxPrice));
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,tags.cs.{${search}}`);
    }

    const sortMap = {
      newest: { column: 'created_at', ascending: false },
      oldest: { column: 'created_at', ascending: true },
      'price-asc': { column: 'price', ascending: true },
      'price-desc': { column: 'price', ascending: false },
      popular: { column: 'total_sold', ascending: false },
      rating: { column: 'rating', ascending: false }
    };

    const sortOption = sortMap[sort] || sortMap.newest;
    query = query.order(sortOption.column, { ascending: sortOption.ascending });

    const { data: products, count, error } = await query.range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    res.json({
      success: true,
      products,
      total: count,
      pages: Math.ceil(count / limit),
      currentPage: Number(page)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('*, users:seller_id(name, avatar, rating, role, business_name, phone, location, joined_at, total_reviews)')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment views
    await supabase
      .from('products')
      .update({ views: product.views + 1 })
      .eq('id', req.params.id);

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, originalPrice, category, subcategory, stock, unit, location, tags, deliveryInfo } = req.body;
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : ['/placeholder-product.jpg'];

    const { data: product, error } = await supabase
      .from('products')
      .insert([{
        title,
        description,
        price: Number(price),
        original_price: Number(originalPrice) || 0,
        category,
        subcategory,
        stock: Number(stock),
        unit,
        location,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        delivery_info: deliveryInfo,
        images,
        seller_id: req.user.id,
        seller_role: req.user.role,
        is_approved: req.user.role === 'admin'
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updates = { ...req.body, updated_at: new Date().toISOString() };
    if (req.files && req.files.length > 0) {
      updates.images = req.files.map(f => `/uploads/${f.filename}`);
    }
    if (updates.tags && typeof updates.tags === 'string') {
      updates.tags = updates.tags.split(',').map(t => t.trim());
    }

    const { data: updated, error: updateError } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) throw updateError;

    res.json({ success: true, product: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.seller_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (deleteError) throw deleteError;

    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyProducts = async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeaturedProducts = async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*, users:seller_id(name, avatar, rating, role)')
      .eq('is_available', true)
      .eq('is_approved', true)
      .order('total_sold', { ascending: false })
      .order('rating', { ascending: false })
      .limit(8);

    if (error) throw error;

    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

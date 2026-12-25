const supabase = require('../config/supabase');

exports.createReview = async (req, res) => {
  try {
    const { productId, sellerId, rating, comment } = req.body;

    // Check if already reviewed
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('reviewer_id', req.user.id)
      .eq('product_id', productId)
      .single();

    if (existingReview) {
      return res.status(400).json({ message: 'You already reviewed this product' });
    }

    // Create review
    const { data: review, error: reviewError } = await supabase
      .from('reviews')
      .insert([{
        reviewer_id: req.user.id,
        product_id: productId,
        seller_id: sellerId,
        rating: Number(rating),
        comment
      }])
      .select('*, users:reviewer_id(name, avatar)')
      .single();

    if (reviewError) throw reviewError;

    // Update product ratings if product review
    if (productId) {
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', productId);

      if (reviewsError) throw reviewsError;

      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

      await supabase
        .from('products')
        .update({
          rating: Number(avgRating.toFixed(1)),
          total_reviews: reviews.length
        })
        .eq('id', productId);
    }

    res.status(201).json({ success: true, review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*, users:reviewer_id(name, avatar)')
      .eq('product_id', req.params.productId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');

const generateOrderNumber = () => 'AGR-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();

exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, notes } = req.body;

    let totalAmount = 0;
    const orderItems = [];

    // Validate items and calculate total
    for (const item of items) {
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.product)
        .single();

      if (productError || !product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}` });
      }

      orderItems.push({
        product_id: product.id,
        title: product.title,
        image: product.images[0] || '',
        price: product.price,
        quantity: item.quantity,
        seller_id: product.seller_id
      });

      totalAmount += product.price * item.quantity;

      // Update product stock and total_sold
      await supabase
        .from('products')
        .update({
          stock: product.stock - item.quantity,
          total_sold: product.total_sold + item.quantity
        })
        .eq('id', product.id);
    }

    // Create order
    const orderNumber = generateOrderNumber();
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([{
        order_number: orderNumber,
        buyer_id: req.user.id,
        total_amount: totalAmount,
        payment_method: paymentMethod || 'card',
        notes: notes || '',
        shipping_street: shippingAddress.street,
        shipping_city: shippingAddress.city,
        shipping_state: shippingAddress.state,
        shipping_country: shippingAddress.country,
        shipping_zip_code: shippingAddress.zipCode
      }])
      .select()
      .single();

    if (orderError) throw orderError;

    // Create order items
    for (const item of orderItems) {
      await supabase
        .from('order_items')
        .insert([{
          order_id: order.id,
          product_id: item.product_id,
          title: item.title,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          seller_id: item.seller_id
        }]);
    }

    // Create order status history
    await supabase
      .from('order_status_history')
      .insert([{
        order_id: order.id,
        status: 'pending',
        note: 'Order placed'
      }]);

    // Notify sellers
    const sellerIds = [...new Set(orderItems.map(i => i.seller_id).filter(Boolean))];
    for (const sellerId of sellerIds) {
      await supabase
        .from('notifications')
        .insert([{
          user_id: sellerId,
          type: 'order',
          title: 'New Order Received!',
          message: `You have a new order #${order.order_number}`,
          link: `/orders/${order.id}`,
          icon: 'shopping-cart'
        }]);
    }

    const { data: populatedOrder } = await supabase
      .from('orders')
      .select('*, users:buyer_id(name, email), order_items(*)')
      .eq('id', order.id)
      .single();

    res.status(201).json({ success: true, order: populatedOrder });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(title, images, price))')
      .eq('buyer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSellerOrders = async (req, res) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, users:buyer_id(name, email, phone), order_items(*, products(title, images))')
      .filter('order_items.seller_id', 'eq', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, users:buyer_id(name, email, phone, avatar), order_items(*, products(title, images, price, category))')
      .eq('id', req.params.id)
      .single();

    if (error || !order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isBuyer = order.buyer_id === req.user.id;
    const isSeller = order.order_items.some(i => i.seller_id === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order status
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        status,
        updated_at: new Date().toISOString(),
        payment_status: status === 'delivered' ? 'paid' : order.payment_status
      })
      .eq('id', req.params.id);

    if (updateError) throw updateError;

    // Add to status history
    await supabase
      .from('order_status_history')
      .insert([{
        order_id: order.id,
        status,
        note: note || `Status updated to ${status}`
      }]);

    // Notify buyer
    await supabase
      .from('notifications')
      .insert([{
        user_id: order.buyer_id,
        type: 'order',
        title: 'Order Status Updated',
        message: `Your order #${order.order_number} is now ${status}`,
        link: `/orders/${order.id}`,
        icon: 'package'
      }]);

    const { data: updatedOrder } = await supabase
      .from('orders')
      .select('*')
      .eq('id', req.params.id)
      .single();

    res.json({ success: true, order: updatedOrder });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('orders')
      .select('*, users:buyer_id(name, email)', { count: 'exact' });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data: orders, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    res.json({ success: true, orders, total: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

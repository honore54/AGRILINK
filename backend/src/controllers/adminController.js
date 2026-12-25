const supabase = require('../config/supabase');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      { count: totalUsers },
      { count: totalProducts },
      { count: totalOrders },
      { count: totalReviews }
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact' }),
      supabase.from('products').select('*', { count: 'exact' }),
      supabase.from('orders').select('*', { count: 'exact' }),
      supabase.from('reviews').select('*', { count: 'exact' })
    ]);

    const { data: orders } = await supabase
      .from('orders')
      .select('total_amount, status, payment_status, created_at');

    const totalRevenue = orders
      .filter(o => o.payment_status === 'paid')
      .reduce((sum, o) => sum + o.total_amount, 0);

    const ordersByStatus = {
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    };

    const { data: usersByRoleData } = await supabase
      .from('users')
      .select('role');

    const usersByRole = {};
    usersByRoleData.forEach(u => {
      usersByRole[u.role] = (usersByRole[u.role] || 0) + 1;
    });

    const { data: recentOrders } = await supabase
      .from('orders')
      .select('*, users:buyer_id(name, email)')
      .order('created_at', { ascending: false })
      .limit(5);

    const { data: recentUsers } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    // Monthly revenue for chart
    const monthlyRevenueData = orders.filter(o => o.payment_status === 'paid');
    const monthlyRevenue = {};
    monthlyRevenueData.forEach(o => {
      const date = new Date(o.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyRevenue[key] = (monthlyRevenue[key] || 0) + o.total_amount;
    });

    res.json({
      success: true,
      stats: { totalUsers, totalProducts, totalOrders, totalRevenue, reviews: totalReviews },
      ordersByStatus,
      usersByRole,
      recentOrders,
      recentUsers,
      monthlyRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('users')
      .select('*', { count: 'exact' });

    if (role && role !== 'all') {
      query = query.eq('role', role);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data: users, count, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (error) throw error;

    res.json({ success: true, users, total: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { is_verified, is_active, role } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .update({
        is_verified: is_verified !== undefined ? is_verified : undefined,
        is_active: is_active !== undefined ? is_active : undefined,
        role: role || undefined,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPendingProducts = async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*, users:seller_id(name, email, role)')
      .eq('is_approved', false)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveProduct = async (req, res) => {
  try {
    const { approved } = req.body;

    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { data: updated, error: updateError } = await supabase
      .from('products')
      .update({ is_approved: approved, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Notify seller
    await supabase
      .from('notifications')
      .insert([{
        user_id: product.seller_id,
        type: 'product',
        title: approved ? 'Product Approved!' : 'Product Rejected',
        message: approved
          ? `Your product "${product.title}" has been approved and is now live.`
          : `Your product "${product.title}" was not approved. Please review and resubmit.`,
        link: `/products/${product.id}`,
        icon: approved ? 'check-circle' : 'x-circle'
      }]);

    res.json({ success: true, product: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.broadcastNotification = async (req, res) => {
  try {
    const { title, message, role } = req.body;

    let userQuery = supabase.from('users').select('id');
    if (role && role !== 'all') {
      userQuery = userQuery.eq('role', role);
    }

    const { data: users, error: usersError } = await userQuery;
    if (usersError) throw usersError;

    const notifications = users.map(u => ({
      user_id: u.id,
      type: 'system',
      title,
      message,
      icon: 'bell'
    }));

    const { error: notifError } = await supabase
      .from('notifications')
      .insert(notifications);

    if (notifError) throw notifError;

    res.json({ success: true, message: `Notification sent to ${users.length} users` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

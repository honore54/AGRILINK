const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, phone, location, businessName } = req.body;

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Validate role
    const allowedRoles = ['farmer', 'seed_seller', 'supplier', 'buyer'];
    const userRole = allowedRoles.includes(role) ? role : 'buyer';

    // Create user
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([{
        name,
        email,
        password: hashedPassword,
        role: userRole,
        phone: phone || '',
        location: location || '',
        business_name: businessName || ''
      }])
      .select()
      .single();

    if (userError) throw userError;

    // Create welcome notification
    await supabase
      .from('notifications')
      .insert([{
        user_id: user.id,
        type: 'system',
        title: 'Welcome to AgriLink!',
        message: `Hello ${name}! Your account has been created successfully. Start exploring the marketplace.`,
        icon: 'star'
      }]);

    const token = generateToken(user.id);
    const userResponse = { ...user };
    delete userResponse.password;

    res.status(201).json({ success: true, token, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (userError || !user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if account is active
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const token = generateToken(user.id);
    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ success: true, token, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, location, bio, businessName } = req.body;
    const update = {
      name,
      phone,
      location,
      bio,
      business_name: businessName,
      updated_at: new Date().toISOString()
    };

    // Remove undefined fields
    Object.keys(update).forEach(key => update[key] === undefined && delete update[key]);

    if (req.file) {
      update.avatar = `/uploads/${req.file.filename}`;
    }

    const { data: user, error } = await supabase
      .from('users')
      .update(update)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;

    const userResponse = { ...user };
    delete userResponse.password;

    res.json({ success: true, user: userResponse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get current user
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('password')
      .eq('id', req.user.id)
      .single();

    if (fetchError || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const { error: updateError } = await supabase
      .from('users')
      .update({
        password: hashedPassword,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.user.id);

    if (updateError) throw updateError;

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

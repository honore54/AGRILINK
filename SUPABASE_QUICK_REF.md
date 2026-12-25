# Supabase Quick Reference for AgriLink

## 🔗 Connection

```javascript
const supabase = require('./src/config/supabase');
```

---

## 📖 Common Query Patterns

### SELECT (Read)

```javascript
// Get single record
const { data: user } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single();

// Get multiple records
const { data: products } = await supabase
  .from('products')
  .select('*')
  .order('created_at', { ascending: false });

// With pagination
const { data, count } = await supabase
  .from('products')
  .select('*', { count: 'exact' })
  .range(0, 11);  // First 12 items

// With relationships (join)
const { data: orders } = await supabase
  .from('orders')
  .select('*, users:buyer_id(name, email), order_items(*)');

// With filters
const { data: sellers } = await supabase
  .from('users')
  .select('*')
  .eq('role', 'farmer')
  .eq('is_active', true);

// With search
const { data: results } = await supabase
  .from('products')
  .select('*')
  .or(`title.ilike.%search%,description.ilike.%search%`);
```

### INSERT (Create)

```javascript
// Single record
const { data: user, error } = await supabase
  .from('users')
  .insert([{ name, email, password, role }])
  .select()
  .single();

// Multiple records
const { data: notifications } = await supabase
  .from('notifications')
  .insert([
    { user_id, type: 'system', title, message },
    { user_id, type: 'order', title, message }
  ]);
```

### UPDATE (Modify)

```javascript
// Update single record
const { data: updated } = await supabase
  .from('products')
  .update({ title, price, updated_at: new Date().toISOString() })
  .eq('id', productId)
  .select()
  .single();

// Update multiple records
await supabase
  .from('orders')
  .update({ status: 'delivered' })
  .eq('status', 'shipped');

// Increment value
const { data: product } = await supabase
  .from('products')
  .select('views')
  .eq('id', productId)
  .single();

await supabase
  .from('products')
  .update({ views: product.views + 1 })
  .eq('id', productId);
```

### DELETE (Remove)

```javascript
// Delete single record
const { error } = await supabase
  .from('users')
  .delete()
  .eq('id', userId);

// Delete multiple records
await supabase
  .from('notifications')
  .delete()
  .eq('user_id', userId)
  .eq('read', true);
```

---

## 🔐 Authentication

```javascript
// Hash password
const hashed = await bcrypt.hash(password, 12);

// Verify password
const isValid = await bcrypt.compare(enteredPassword, hashedPassword);

// Generate JWT
const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Verify JWT (in middleware)
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const userId = decoded.id;
```

---

## 🔄 Transaction Example

```javascript
// Supabase transactions
async function transferFunds(fromUserId, toUserId, amount) {
  try {
    // Start transaction
    const { error: debit } = await supabase
      .from('accounts')
      .update({ balance: 'balance - ' + amount })
      .eq('user_id', fromUserId);

    if (debit) throw debit;

    const { error: credit } = await supabase
      .from('accounts')
      .update({ balance: 'balance + ' + amount })
      .eq('user_id', toUserId);

    if (credit) throw credit;
  } catch (error) {
    console.error('Transaction failed:', error);
  }
}
```

---

## 🎯 Error Handling

```javascript
const { data, error } = await supabase
  .from('users')
  .select('*');

if (error) {
  console.error('Error:', error.message);
  // Handle error
  res.status(500).json({ message: error.message });
} else {
  // Use data
  res.json({ data });
}
```

---

## 🔍 Filtering & Operators

```javascript
// Comparison operators
.eq('id', value)           // equals
.neq('id', value)          // not equals
.gt('price', 100)          // greater than
.gte('price', 100)         // greater than or equal
.lt('price', 100)          // less than
.lte('price', 100)         // less than or equal

// String operators
.ilike('name', '%john%')   // case-insensitive like
.like('name', '%john%')    // case-sensitive like
.in('role', ['admin', 'farmer'])

// Array operators
.cs('tags', '["electronics"]')  // contains
.cd('tags', '["electronics"]')  // contained by

// Logical operators
.or('email.eq.a@b.com,email.eq.c@d.com')
.and('is_active.eq.true,is_verified.eq.true')
```

---

## 📊 Aggregation

```javascript
// Count records
const { count } = await supabase
  .from('orders')
  .select('*', { count: 'exact' });

// Group by (fetch all, then group in JavaScript)
const { data: reviews } = await supabase
  .from('reviews')
  .select('rating');

const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
```

---

## 🕐 Timestamps

```javascript
// Supabase auto-manages timestamps
created_at: NOW()            // Automatically set on insert
updated_at: NOW()            // Automatically updated on modify

// In updates, manually set timestamp:
{
  title: 'New Title',
  updated_at: new Date().toISOString()
}
```

---

## 🆔 Working with UUIDs

```javascript
// Generate UUID (already done by Supabase)
// All new records automatically get UUID

// UUID format: f47ac10b-58cc-4372-a567-0e02b2c3d479

// Use UUID in relationships:
const { data: product } = await supabase
  .from('products')
  .select('seller_id')  // This is a UUID
  .eq('id', productId)
  .single();

// Use in filter:
await supabase
  .from('products')
  .select('*')
  .eq('seller_id', sellerId);  // sellerId is UUID
```

---

## 🔗 Relationships (Joins)

```javascript
// Foreign key exists: order.buyer_id -> users.id

// Join syntax:
const { data } = await supabase
  .from('orders')
  .select(`
    *,
    users:buyer_id(name, email, phone),
    order_items(*, products(title, price))
  `);

// Nested select:
'*, users:seller_id(name, avatar, rating)'
'*, order_items(*, products(*))'
```

---

## 💡 Performance Tips

```javascript
// ✅ Good - Use pagination
.range(0, 19)

// ✅ Good - Select only needed columns
.select('id, name, email')

// ❌ Avoid - Fetching all records
// (use pagination or filters instead)

// ✅ Good - Use order with limit
.order('created_at', { ascending: false })
.limit(10)

// ✅ Good - Index commonly filtered columns
// (Already done in schema)
```

---

## 🔐 Sensitive Data

```javascript
// Remove password before sending to client
const { password, ...userWithoutPassword } = user;
return userWithoutPassword;

// Or select without password:
const { data: user } = await supabase
  .from('users')
  .select('id, name, email, role')  // No password!
  .eq('id', userId)
  .single();
```

---

## 🆘 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| `SUPABASE_URL is required` | Check `.env` file |
| `Foreign key constraint` | Ensure parent record exists |
| `UUID format error` | Don't manually create UUIDs |
| `Timeout` | Add `.range()` for large tables |
| `No data returned` | Check if record exists, use `.single()` for one record |
| `Duplicate key error` | Check unique constraints, e.g., email |

---

## 📚 Useful Resources

- [Supabase Docs](https://docs.supabase.com)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [JavaScript Client](https://supabase.com/docs/reference/javascript/v2)
- [REST API](https://supabase.com/docs/reference/api/rest-api)

---

## 🚀 Quick Setup Recap

```bash
# 1. Install
npm install @supabase/supabase-js

# 2. Configure
# Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env

# 3. Initialize
const supabase = require('@supabase/supabase-js');
const client = createClient(url, key);

# 4. Use
const { data, error } = await supabase.from('table').select('*');
```

---

**Happy querying! 🎉**

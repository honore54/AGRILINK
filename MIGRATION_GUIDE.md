# MongoDB to Supabase Migration Guide

## Overview
This project has been migrated from MongoDB to Supabase (PostgreSQL). Below is a comprehensive guide for the changes made and how to set everything up.

---

## What Changed?

### Database
- **Before**: MongoDB (NoSQL document database)
- **After**: Supabase PostgreSQL (Relational SQL database)

### Key Technical Changes

| Aspect | MongoDB | Supabase |
|--------|---------|----------|
| **ID Type** | ObjectId | UUID |
| **Queries** | Mongoose ODM | Supabase JS Client + PostgreSQL |
| **Authentication** | Custom JWT | Custom JWT (same pattern) |
| **Relationships** | References/Population | Foreign Keys/Joins |
| **Aggregation** | $match, $group, $lookup | SQL GROUP BY, JOINs |

---

## Setup Instructions

### 1. Create Supabase Project
1. Visit [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in details and create
4. Wait for the project to be ready
5. Go to **Settings > API** and copy:
   - `Project URL` (SUPABASE_URL)
   - `Secret API Key` (SUPABASE_SECRET_KEY)

### 2. Create Database Schema
1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Open `SUPABASE_SCHEMA.sql` from project root
4. Copy all content and paste into SQL Editor
5. Click "Run"
6. All tables and indexes will be created

### 3. Configure Environment
```bash
# backend/.env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=replace_with_your_supabase_secret_key
JWT_SECRET=replace_with_a_unique_random_secret
CLIENT_URL=http://localhost:5173
```

### 4. Install Dependencies
```bash
cd backend
npm install
```

### 5. Start Backend
```bash
npm run dev
```

---

## Database Schema

All tables have been created with proper:
- ✅ UUID primary keys
- ✅ Foreign key constraints
- ✅ Timestamps (created_at, updated_at)
- ✅ Indexes for performance
- ✅ Check constraints for enums

### Main Tables
1. **users** - User accounts and profiles
2. **products** - Agricultural products/listings
3. **orders** - Purchase orders
4. **order_items** - Items within orders
5. **order_status_history** - Order status changes
6. **messages** - Direct messages between users
7. **conversations** - Conversation threads
8. **reviews** - Product and seller reviews
9. **notifications** - User notifications

---

## Controller Updates

All controllers have been updated to use Supabase:

### Example Pattern Change

**MongoDB (Before):**
```javascript
const user = await User.findById(userId);
await Product.findByIdAndUpdate(productId, { $inc: { views: 1 } });
```

**Supabase (After):**
```javascript
const { data: user } = await supabase
  .from('users')
  .select('*')
  .eq('id', userId)
  .single();

await supabase
  .from('products')
  .update({ views: product.views + 1 })
  .eq('id', productId);
```

### Updated Controllers
- ✅ `authController.js` - Register, login, profile management
- ✅ `productController.js` - Product CRUD and queries
- ✅ `orderController.js` - Order management
- ✅ `messageController.js` - Messaging system
- ✅ `reviewController.js` - Reviews system
- ✅ `notificationController.js` - Notifications
- ✅ `adminController.js` - Admin dashboard and management

---

## Authentication

Authentication flow remains the same:
1. User registers with email/password
2. Password hashed with bcryptjs
3. JWT token generated
4. Token sent in Authorization header
5. Middleware validates token and fetches user from Supabase

**Key Difference**: User ID is now a UUID instead of MongoDB ObjectId

---

## Data Migration (Optional)

If you have existing MongoDB data:

1. Export from MongoDB:
   ```bash
   mongoexport --collection=users --db=agrilink --out=users.json
   ```

2. Transform data to match Supabase schema (convert ObjectIds to UUIDs)

3. Import to Supabase using the SQL Editor or REST API

---

## Seeding Demo Data

To add demo users/products manually:

```javascript
const supabase = require('./src/config/supabase');

const demoUsers = [
  { name: 'Admin User', email: 'admin@agrilink.com', role: 'admin', ... },
  // ...
];

await supabase.from('users').insert(demoUsers);
```

Create a `seed-supabase.js` file in the backend root and run:
```bash
node seed-supabase.js
```

---

## Common Issues & Solutions

### Issue: "SUPABASE_URL not found"
**Solution**: Check `.env` file has correct SUPABASE_URL and SUPABASE_SECRET_KEY

### Issue: "UUID format error"
**Solution**: Supabase expects valid UUIDs. Use `uuid_generate_v4()` function

### Issue: "Foreign key constraint violation"
**Solution**: Ensure referenced records exist in parent tables before inserting

### Issue: "Password comparison failing"
**Solution**: bcryptjs password hashing/comparison is still the same, ensure `.matchPassword()` is being called correctly in auth

---

## Frontend Changes (Minimal)

The frontend requires **NO changes** as it communicates via the same API endpoints. All changes are backend-only.

---

## Testing

After migration:

1. **Test User Registration**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","email":"test@agrilink.com","password":"test123","role":"buyer"}'
   ```

2. **Test Product Listing**
   ```bash
   curl http://localhost:5000/api/products
   ```

3. **Test Protected Route**
   ```bash
   # Set ACCESS_TOKEN from the login response first.
   AUTH_HEADER="Bearer ${ACCESS_TOKEN}"
   curl -H "Authorization: ${AUTH_HEADER}" \
     http://localhost:5000/api/auth/profile
   ```

---

## Performance Tips

- Row Level Security (RLS) can be enabled in Supabase for added security
- Indexes are already created for common queries
- Consider enabling Realtime subscriptions for live updates
- Use Supabase's built-in Vector search for full-text search on products

---

## Support

For Supabase documentation: [docs.supabase.com](https://docs.supabase.com)
For migration issues: Check error logs in Supabase dashboard

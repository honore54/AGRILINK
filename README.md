# 🌱 AgriLink — Digital Agricultural Marketplace

A full-stack agricultural marketplace platform connecting farmers, seed sellers, suppliers, and buyers across Africa.

---

## 🚀 Quick Start (4 Steps)

### Step 1 — Set Up Supabase Database

1. **Create a Supabase Project:**
   - Go to [supabase.com](https://supabase.com) and create a new project
   - Save your **Project URL** and **Secret API Key** (found in Settings > API)

2. **Run the SQL Schema:**
   - Open the SQL Editor in your Supabase dashboard
   - Copy the entire content from `SUPABASE_SCHEMA.sql` in the project root
   - Paste and execute it to create all tables and indexes

3. **Save Credentials:**
   - Copy `backend/.env.example` to `backend/.env`
   - Fill in your Supabase URL and Secret API Key:
   ```bash
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SECRET_KEY=replace_with_your_supabase_secret_key
   JWT_SECRET=replace_with_a_unique_random_secret
   CLIENT_URL=http://localhost:5173
   ```

---

### Step 2 — Install Dependencies

Open **two terminals**:

**Terminal 1 (Backend):**
```bash
cd agrilink/backend
npm install
```

**Terminal 2 (Frontend):**
```bash
cd agrilink/frontend
npm install
```

---

### Step 3 — Start the Application

**In Terminal 1 (Backend):**
```bash
cd agrilink/backend
npm run dev         # Start backend on port 5000
```

**In Terminal 2 (Frontend):**
```bash
cd agrilink/frontend
npm run dev         # Start frontend on port 5173
```

**Open:** http://localhost:5173

---

### Step 4 — Seed Demo Data (Optional)

Add demo users and products to your Supabase database:
```bash
# In backend directory, create and run seed script for Supabase
node seed-supabase.js  # (coming soon - manual insert for now)
```

---

## 🔑 Demo Login Credentials

| Role        | Email                    | Password     |
|-------------|--------------------------|--------------|
| 👑 Admin     | admin@agrilink.com       | admin123     |
| 👨‍🌾 Farmer   | farmer@agrilink.com      | farmer123    |
| 🌱 Seed Seller | seller@agrilink.com    | seller123    |
| 🚜 Supplier  | supplier@agrilink.com    | supplier123  |
| 🛒 Buyer     | buyer@agrilink.com       | buyer123     |

---

## 🏗️ Project Structure

```
agrilink/
├── SUPABASE_SCHEMA.sql       # Database schema (run in Supabase dashboard)
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── config/           # Supabase configuration
│   │   ├── controllers/      # Route handlers
│   │   ├── middleware/       # Auth, upload middleware
│   │   └── routes/           # API routes
│   ├── uploads/              # Uploaded images (auto-created)
│   ├── server.js             # Main entry point
│   ├── package.json          # Dependencies
│   ├── .env.example          # Environment template
│   └── .env                  # Your environment variables (git ignored)
│
└── frontend/                 # React 18 + Vite
    ├── src/
    │   ├── components/       # Reusable UI components
    │   ├── context/          # Auth, Cart, Socket contexts
    │   ├── pages/            # All page components
    │   └── services/         # Axios API service
    ├── public/               # Static assets
    └── index.html
```

---

## ✨ Features

### 🔐 Authentication
- Role-based registration (Farmer, Seed Seller, Supplier, Buyer)
- JWT authentication with 7-day tokens
- Protected routes per role

### 🛒 Marketplace
- Product listings with images, categories, pricing
- Advanced search, filter, and sort
- Product detail with reviews and star ratings
- Add to cart, quantity management

### 📦 Orders
- Full checkout flow with shipping address
- Multiple payment methods (Card, Mobile Money, Cash)
- Real-time order status tracking
- Status history timeline

### 💬 Messaging
- Real-time chat using Socket.io
- Online user indicators
- Typing indicators
- Conversation management

### 📊 Dashboards
- **Admin:** Stats, revenue charts, user management, product approval
- **Farmers/Sellers/Suppliers:** Product performance, orders received
- **Buyers:** Order history, quick actions

### ⚙️ Admin Panel
- Approve/reject products
- Verify/deactivate users
- View all orders
- Broadcast notifications to user groups

---

## 🛠️ Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, React Router v6   |
| State     | Context API + useReducer                        |
| Charts    | Recharts                                        |
| Real-time | Socket.io-client                                |
| HTTP      | Axios                                           |
| Backend   | Node.js, Express.js                             |
| Database  | Supabase PostgreSQL                              |
| Auth      | JWT + bcryptjs                                  |
| Uploads   | Multer (local storage)                          |
| Sockets   | Socket.io                                       |

---

## 🌐 API Endpoints

```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login
GET    /api/auth/profile           Get profile
PUT    /api/auth/profile           Update profile

GET    /api/products               List products (filter/search/sort)
GET    /api/products/featured      Featured products
GET    /api/products/:id           Product detail
POST   /api/products               Create product (sellers only)
PUT    /api/products/:id           Update product
DELETE /api/products/:id           Delete product

POST   /api/orders                 Place order
GET    /api/orders/my              My purchases
GET    /api/orders/seller          Orders received as seller
GET    /api/orders/:id             Order detail
PUT    /api/orders/:id/status      Update order status

GET    /api/messages/conversations All conversations
GET    /api/messages/:userId       Chat messages
POST   /api/messages               Send message

POST   /api/reviews                Submit review
GET    /api/reviews/product/:id    Product reviews

GET    /api/notifications          My notifications
PUT    /api/notifications/read-all Mark all read

GET    /api/admin/stats            Dashboard stats
GET    /api/admin/users            All users
PUT    /api/admin/users/:id        Update user
GET    /api/admin/products/pending Pending products
PUT    /api/admin/products/:id/approve Approve product
POST   /api/admin/notify           Broadcast notification
```

---

## Environment Variables (backend/.env)

Copy `backend/.env.example` to `backend/.env` and configure the values locally.

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=replace_with_your_supabase_secret_key
JWT_SECRET=replace_with_a_unique_random_secret
CLIENT_URL=http://localhost:5173

# Optional: Cloudinary image uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Stripe payments
STRIPE_SECRET_KEY=your_stripe_secret_key

# Optional: Email notifications
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## 📦 Production Build

```bash
# Build frontend
cd frontend
npm run build

# Serve with backend (add static serving in server.js)
cd ../backend
NODE_ENV=production npm start
```

---

## 🐛 Troubleshooting

**Supabase connection failed:**
- Confirm that your Supabase project is active.
- Check `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `backend/.env`.
- Use your current Secret API Key, not the disabled legacy key.

**Port already in use:**
- Kill process: `npx kill-port 5000` or `npx kill-port 5173`

**Images not loading:**
- The `uploads/` folder is auto-created on first upload
- Ensure backend is running when frontend starts

**Socket not connecting:**
- Both frontend and backend must be running
- Check CLIENT_URL in `.env` matches your frontend URL

---

Made with ❤️ for African Agriculture 🌍

# 🔑 How to Get Your Supabase Credentials

## Step 1: Get Your Project URL & Secret API Key

1. **Open Supabase Dashboard**
   - Go to your project at supabase.com
   - Click on your project name

2. **Go to Settings > API**
   - Click ⚙️ Settings (bottom left)
   - Click "API" tab
   - You'll see:
     - **Project URL** (like: `https://xxxxx.supabase.co`)
     - **Project API Keys** section

3. **Create or copy a Secret API Key**
   - Under "Project API Keys", create or select a Secret API Key for this backend
   - Copy the key value (new Secret API keys use the `sb_secret_` prefix)
   - Use this key only on the backend. Never expose it in frontend code.

## Step 2: Update .env File

In `/Users/admin/Downloads/agrilink/backend/.env`:

```
SUPABASE_URL=https://YOUR-PROJECT-URL.supabase.co
SUPABASE_SECRET_KEY=replace_with_your_supabase_secret_key
```

Example:
```
SUPABASE_URL=https://abcdefg123456.supabase.co
SUPABASE_SECRET_KEY=replace_with_your_supabase_secret_key
```

## Step 3: Save and Run

After updating `.env`, you're ready to:
```bash
cd backend
npm install
npm run dev
```

---

**⚠️ Important:** Keep your Secret API Key PRIVATE! Never commit it to GitHub!

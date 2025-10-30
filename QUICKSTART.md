# 🚀 Unfold - Quick Start Guide

## ⚡ Ultra-Fast Setup (5 Minutes)

### Step 1: Copy Project Files (IMPORTANT!)
```powershell
# The project was created in "unfold3" folder
# Copy ALL files to your workspace "unfold 3"

Copy-Item -Path "C:\Users\dell\Desktop\unfold3\*" -Destination "C:\Users\dell\Desktop\unfold 3\" -Recurse -Force
```

### Step 2: Install Dependencies
```powershell
cd "C:\Users\dell\Desktop\unfold 3"
npm install --legacy-peer-deps
```

### Step 3: Setup Supabase (3 minutes)

1. **Create Account:** Go to https://supabase.com and sign up

2. **New Project:**
   - Click "New Project"
   - Name: `unfold`
   - Password: (save it!)
   - Region: Choose closest
   - Click "Create"

3. **Run Database Schema:**
   - Go to SQL Editor (left sidebar)
   - Copy contents of `supabase/schema.sql`
   - Paste and click "Run"
   - Wait ~30 seconds ✅

4. **Create Storage Buckets:**
   - Go to Storage → New Bucket
   - Create these (mark as Public):
     - `avatars`
     - `posts`
     - `stories`
     - `thumbnails`
   - Create private:
     - `messages`

5. **Get API Keys:**
   - Go to Settings → API
   - Copy "Project URL" and "anon public" key

### Step 4: Configure App
```powershell
# Copy environment template
Copy-Item .env.example .env

# Edit .env file and add your keys:
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Step 5: Run!
```powershell
npm start
```

Scan QR code with Expo Go app on your phone!

---

## 📱 What You Can Do Right Now

After setup:

1. **Sign Up** - Create your account
2. **Browse Feed** - See posts (when you follow users)
3. **View Profile** - See your profile
4. **Explore** - Discover content
5. **Settings** - Customize preferences

---

## 🎯 Test User Flow

1. Open app → See splash animation
2. Sign up with email
3. Explore the feed
4. Open camera
5. View your profile
6. Check settings

---

## 🆘 Common Issues

**"Module not found"**
```powershell
npm install --legacy-peer-deps
npx expo start -c
```

**"Can't connect to Supabase"**
- Check .env file exists
- Verify API keys are correct
- Check Supabase project is active

**"Metro bundler error"**
```powershell
npx expo start -c
```

---

## 📖 Full Documentation

- `README.md` - Complete overview
- `SETUP_GUIDE.md` - Detailed setup
- `PROJECT_SUMMARY.md` - What's built
- Code comments - Inline help

---

## ✅ Checklist

Before running:
- [ ] Files copied from unfold3 to "unfold 3"
- [ ] npm install completed
- [ ] Supabase project created
- [ ] Database schema executed
- [ ] Storage buckets created
- [ ] .env file configured
- [ ] npm start works

---

**Ready to build the next Instagram! 🚀**

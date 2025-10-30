# 🚀 Unfold - Complete Setup & Deployment Guide

## 📋 Table of Contents
1. [Initial Setup](#initial-setup)
2. [Supabase Configuration](#supabase-configuration)
3. [Running the App](#running-the-app)
4. [Building for Production](#building-for-production)
5. [Troubleshooting](#troubleshooting)

---

## 🛠️ Initial Setup

### Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js 18+** ([Download](https://nodejs.org/))
- ✅ **npm or yarn** (comes with Node.js)
- ✅ **Git** ([Download](https://git-scm.com/))
- ✅ **Expo CLI** (will install during setup)
- ✅ **Supabase Account** ([Sign up](https://supabase.com))

### Step 1: Move Project Files

**Important:** The project was created in `unfold3` directory. You need to copy all files:

```powershell
# PowerShell commands
# Copy all files from unfold3 to your workspace
Copy-Item -Path "C:\Users\dell\Desktop\unfold3\*" -Destination "C:\Users\dell\Desktop\unfold 3\" -Recurse -Force
```

### Step 2: Install Dependencies

```powershell
# Navigate to project
cd "C:\Users\dell\Desktop\unfold 3"

# Install all dependencies
npm install

# If you encounter peer dependency issues, use:
npm install --legacy-peer-deps
```

### Step 3: Install Expo CLI (if not installed)

```powershell
npm install -g expo-cli
```

---

## 🗄️ Supabase Configuration

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in:
   - Project Name: `unfold`
   - Database Password: (save this securely)
   - Region: Choose closest to you
   - Pricing: Free tier is fine for development

### Step 2: Setup Database Schema

1. Open Supabase Dashboard
2. Go to **SQL Editor** (left sidebar)
3. Open the file `supabase/schema.sql` from your project
4. Copy ALL contents
5. Paste into SQL Editor
6. Click **"Run"**
7. Wait for success message (may take 30-60 seconds)

✅ This creates:
- 13 tables with proper relationships
- All Row Level Security (RLS) policies
- Triggers for automatic counts
- Indexes for performance

### Step 3: Create Storage Buckets

1. Go to **Storage** (left sidebar)
2. Click **"Create bucket"**
3. Create these buckets (one by one):

| Bucket Name | Public | Description |
|-------------|--------|-------------|
| `avatars` | ✅ Yes | User profile pictures |
| `posts` | ✅ Yes | Post images/videos |
| `stories` | ✅ Yes | Story content |
| `messages` | ❌ No | Private message media |
| `thumbnails` | ✅ Yes | Video thumbnails |

4. For public buckets, go to bucket → Policies → "New Policy" → "Enable public access"

### Step 4: Get API Keys

1. Go to **Settings** → **API**
2. You'll see:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: Long string starting with `eyJ...`

3. Copy both values

### Step 5: Configure Environment Variables

1. In your project root, copy the example:
```powershell
Copy-Item .env.example .env
```

2. Edit `.env` with your favorite editor:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **NEVER commit `.env` to version control!**

### Step 6: Enable Authentication Providers

#### Email/Password (Required)

1. Go to **Authentication** → **Providers**
2. Find **Email**
3. Toggle **"Enable Email provider"**
4. Save

#### Google OAuth (Optional but Recommended)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Go to **APIs & Services** → **Credentials**
4. Create **OAuth 2.0 Client ID**:
   - Application type: Web application
   - Authorized redirect URIs:
     ```
     https://your-project-id.supabase.co/auth/v1/callback
     ```
5. Copy Client ID and Client Secret
6. In Supabase:
   - Go to **Authentication** → **Providers** → **Google**
   - Toggle enable
   - Paste Client ID and Secret
   - Save

---

## ▶️ Running the App

### Development Mode

```powershell
# Start Expo dev server
npx expo start

# Or use npm script
npm start
```

You'll see a QR code and options:

### Run on Physical Device

1. **Install Expo Go app:**
   - Android: [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Scan QR code:**
   - Android: Use Expo Go app
   - iOS: Use Camera app → tap notification

### Run on Emulator/Simulator

**Android:**
```powershell
# Open Android Studio first and start emulator
npm run android
```

**iOS (macOS only):**
```powershell
npm run ios
```

**Web:**
```powershell
npm run web
```

---

## 🏗️ Building for Production

### Using EAS Build (Recommended)

1. **Install EAS CLI:**
```powershell
npm install -g eas-cli
```

2. **Login to Expo:**
```powershell
eas login
```

3. **Configure EAS:**
```powershell
eas build:configure
```

4. **Build Android:**
```powershell
# APK (for testing)
eas build -p android --profile preview

# AAB (for Play Store)
eas build -p android --profile production
```

5. **Build iOS (requires Apple Developer account):**
```powershell
# Development build
eas build -p ios --profile development

# App Store build
eas build -p ios --profile production
```

### Local Builds (Advanced)

**Android:**
```powershell
npx expo run:android --variant release
```

**iOS:**
```powershell
npx expo run:ios --configuration Release
```

---

## 📱 Publishing to Stores

### Google Play Store

1. Build AAB using EAS
2. Create app on [Google Play Console](https://play.google.com/console)
3. Upload AAB
4. Fill in store listing, screenshots, etc.
5. Submit for review

### Apple App Store

1. Build IPA using EAS
2. Create app on [App Store Connect](https://appstoreconnect.apple.com)
3. Upload IPA using Transporter app
4. Fill in app information
5. Submit for review

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Metro bundler can't listen on port 8081"

**Solution:**
```powershell
# Kill process on port 8081
npx react-native-kill-packager
# Or manually:
netstat -ano | findstr :8081
taskkill /PID <PID> /F
```

#### 2. "Unable to resolve module"

**Solution:**
```powershell
# Clear cache
npx expo start -c

# Or delete and reinstall
Remove-Item -Recurse -Force node_modules
npm install
```

#### 3. Supabase connection error

**Check:**
- ✅ `.env` file exists and has correct values
- ✅ Supabase URL and key are correct
- ✅ Project is not paused (free tier)
- ✅ RLS policies are set up correctly

**Test connection:**
```javascript
// Add to App.js temporarily
import { supabase } from './src/services/supabase';

supabase.from('users').select('count').then(console.log);
```

#### 4. Camera not working

**Check permissions:**
- Android: Check `app.json` permissions
- iOS: Check `Info.plist` usage descriptions
- Simulator: Camera doesn't work on iOS simulator

#### 5. Build failures

**Common fixes:**
```powershell
# Clear Expo cache
npx expo start -c

# Clear npm cache
npm cache clean --force

# Reinstall
Remove-Item -Recurse -Force node_modules
npm install --legacy-peer-deps
```

---

## 📊 Performance Optimization

### Before Production

1. **Optimize Images:**
   - Use compressed formats (WebP)
   - Lazy load images
   - Use Supabase CDN

2. **Enable Hermes (Android):**
   ```json
   // app.json
   {
     "android": {
       "enableHermes": true
     }
   }
   ```

3. **Enable production mode:**
   ```javascript
   // Disable console logs
   if (!__DEV__) {
     console.log = () => {};
     console.warn = () => {};
     console.error = () => {};
   }
   ```

4. **Optimize bundle:**
   ```powershell
   npx expo export
   ```

---

## 🔒 Security Checklist

Before going live:

- ✅ All RLS policies active
- ✅ No API keys in code
- ✅ `.env` in `.gitignore`
- ✅ HTTPS only
- ✅ Input validation on all forms
- ✅ Rate limiting enabled (Supabase dashboard)
- ✅ Secure password requirements
- ✅ 2FA enabled for admin accounts

---

## 📈 Post-Launch Monitoring

### Analytics Setup

Add analytics (optional):
```powershell
npm install @react-native-firebase/analytics
```

### Error Tracking

Add Sentry (optional):
```powershell
npm install @sentry/react-native
```

### Monitor Supabase

- Check **Database** → **Performance**
- Monitor **Auth** → **Users**
- Watch **Storage** usage
- Review **Logs** daily

---

## 🎓 Learning Resources

- [Expo Docs](https://docs.expo.dev/)
- [Supabase Docs](https://supabase.com/docs)
- [React Navigation](https://reactnavigation.org/docs/getting-started)
- [React Native Docs](https://reactnative.dev/docs/getting-started)

---

## 🆘 Getting Help

If you're stuck:

1. Check this guide again
2. Review error messages carefully
3. Check Supabase logs
4. Review Expo logs
5. Search [Stack Overflow](https://stackoverflow.com)
6. Check [Expo Forums](https://forums.expo.dev/)

---

## ✅ Pre-Flight Checklist

Before your first run:

- [ ] Node.js 18+ installed
- [ ] npm packages installed
- [ ] Supabase project created
- [ ] Database schema executed
- [ ] Storage buckets created
- [ ] `.env` file configured
- [ ] Auth providers enabled
- [ ] Expo CLI installed

---

**Ready to launch!** 🚀

```powershell
npm start
```

---

**Questions?** Check the main [README.md](./README.md) or review the code comments.

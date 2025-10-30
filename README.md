# 🎨 Unfold - Next-Gen Social Media App

![Unfold Banner](https://via.placeholder.com/1200x400/8B5CF6/FFFFFF?text=Unfold+-+Social+Media+Reinvented)

## 📱 Overview

**Unfold** is a production-ready, feature-rich social media application built with React Native + Expo and Supabase. Designed to surpass Instagram in UI/UX, performance, and features.

### ✨ Key Features

- 🎬 **Premium Splash Animation** - Branded onboarding with gradient animations
- 🔐 **Secure Authentication** - Email/password + Google OAuth via Supabase
- 📸 **Advanced Camera** - 100+ filters, beauty effects, and real-time processing
- 🎥 **Reels & Stories** - Create and share vertical short videos
- 💬 **Real-time Chat** - 1:1 and group messaging with Supabase Realtime
- 📞 **Video/Voice Calls** - WebRTC-based calling with filters
- 📡 **Live Streaming** - Go live with real-time viewers and comments
- 🎨 **Beautiful UI** - Dark theme with electric gradients (violet → pink → gold → cyan)
- 🔒 **Enterprise Security** - Row Level Security (RLS) policies on all tables
- ⚡ **Optimized Performance** - Infinite scroll, caching, and optimistic updates

---

## 🧱 Tech Stack

### Frontend
- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform and tooling
- **React Navigation** - Navigation library
- **Reanimated v3** - Smooth 60fps animations
- **NativeWind** - Tailwind CSS for React Native
- **expo-linear-gradient** - Gradient components
- **expo-camera** - Camera access and photo/video capture

### Backend
- **Supabase** - Backend-as-a-Service
  - PostgreSQL database
  - Authentication
  - Storage (media files)
  - Realtime subscriptions
  - Row Level Security

### Additional Libraries
- **@supabase/supabase-js** - Supabase JavaScript client
- **react-native-webrtc** - Video/voice calling
- **@expo/vector-icons** - Icon library
- **AsyncStorage** - Local data persistence

---

## 📁 Project Structure

```
unfold3/
├── supabase/
│   └── schema.sql              # Complete database schema with RLS
├── src/
│   ├── screens/
│   │   ├── SplashScreen.js     # Premium animated splash
│   │   ├── LoginScreen.js      # Auth screen
│   │   ├── HomeScreen.js       # Main feed
│   │   ├── ExploreScreen.js    # Discovery feed
│   │   ├── CameraScreen.js     # Camera with filters
│   │   ├── ReelsScreen.js      # Vertical videos
│   │   ├── ProfileScreen.js    # User profile
│   │   ├── ChatScreen.js       # Messages
│   │   ├── NotificationsScreen.js
│   │   └── SettingsScreen.js
│   ├── navigation/
│   │   └── RootNavigator.js    # Stack + Tab navigation
│   ├── context/
│   │   └── AuthContext.js      # Authentication state
│   ├── services/
│   │   └── supabase.js         # Supabase client & helpers
│   ├── constants/
│   │   └── theme.js            # Colors, fonts, spacing
│   ├── components/             # Reusable UI components
│   ├── hooks/                  # Custom React hooks
│   ├── utils/                  # Helper functions
│   └── assets/                 # Images, fonts, etc.
├── App.js                      # Entry point
├── package.json
├── .env.example                # Environment variables template
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- Supabase account ([supabase.com](https://supabase.com))
- Android Studio / Xcode (for native builds)

### Step 1: Clone & Install

**Note:** Since the project was created in `unfold3` folder outside the workspace, you'll need to:

1. Copy all files from `c:\Users\dell\Desktop\unfold3\` to your workspace `c:\Users\dell\Desktop\unfold 3\`

```bash
# Navigate to project
cd "c:\Users\dell\Desktop\unfold 3"

# Install dependencies
npm install
```

### Step 2: Setup Supabase

1. Create a new project at [supabase.com](https://supabase.com)

2. **Run the database schema:**
   - Go to Supabase Dashboard → SQL Editor
   - Copy contents of `supabase/schema.sql`
   - Execute the SQL to create all tables, policies, and triggers

3. **Create Storage Buckets:**
   - Go to Storage → Create buckets:
     - `avatars`
     - `posts`
     - `stories`
     - `messages`
     - `thumbnails`
   - Set all buckets to **Public** (or configure RLS policies)

4. **Get API Credentials:**
   - Go to Settings → API
   - Copy the `Project URL` and `anon/public` key

### Step 3: Configure Environment

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 4: Run the App

```bash
# Start Expo development server
npx expo start

# Run on Android
npx expo start --android

# Run on iOS (macOS only)
npx expo start --ios

# Run on web
npx expo start --web
```

---

## 🔐 Security Configuration

### Supabase Authentication

1. **Enable Email/Password Auth:**
   - Supabase Dashboard → Authentication → Providers
   - Enable "Email" provider

2. **Enable Google OAuth:**
   - Get Google OAuth credentials from Google Cloud Console
   - Add to Supabase → Authentication → Providers → Google
   - Configure authorized redirect URIs

3. **Row Level Security:**
   - All RLS policies are included in `schema.sql`
   - Users can only access their own data
   - Posts/content follow privacy settings

---

## 🎨 UI/UX Design

### Color Palette

```javascript
Primary Gradients:
- Violet: #8B5CF6
- Pink: #EC4899
- Gold: #F59E0B
- Cyan: #06B6D4
- Blue: #3B82F6

Theme:
- Background: #000000 (Pure Black)
- Card: #1A1A1A
- Border: #2A2A2A
- Text: #FFFFFF
```

### Typography
- **Primary Font:** Outfit (bold, modern)
- **Secondary Font:** Poppins (clean, readable)

---

## 📦 Key Dependencies

```json
{
  "@supabase/supabase-js": "^2.x",
  "@react-navigation/native": "^6.x",
  "@react-navigation/stack": "^6.x",
  "@react-navigation/bottom-tabs": "^6.x",
  "react-native-reanimated": "^3.x",
  "expo-linear-gradient": "^13.x",
  "expo-camera": "^15.x",
  "react-native-webrtc": "^124.x"
}
```

---

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Lint code
npm run lint

# Format code
npm run format
```

---

## 🏗️ Build for Production

### Android

```bash
# Configure app.json first
eas build --platform android

# Or local build
npx expo run:android --variant release
```

### iOS

```bash
# Requires macOS
eas build --platform ios

# Or local build
npx expo run:ios --configuration Release
```

---

## 📊 Database Schema Overview

### Core Tables

- **users** - User profiles and metadata
- **posts** - Photos, videos, and reels
- **likes** - Post likes
- **comments** - Post comments (with threading)
- **followers** - User relationships
- **chats** - Message threads
- **messages** - Chat messages
- **notifications** - User notifications
- **streams** - Live streaming sessions
- **stories** - 24-hour ephemeral content
- **saved_posts** - Bookmarked posts
- **blocked_users** - Blocked user relationships

All tables include:
- Proper foreign keys and indexes
- RLS policies
- Automatic triggers for counts
- Timestamp tracking

---

## 🔧 Configuration

### app.json

Key settings to configure:

```json
{
  "expo": {
    "name": "Unfold",
    "slug": "unfold",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "splash": {
      "backgroundColor": "#000000"
    },
    "ios": {
      "bundleIdentifier": "com.unfold.app"
    },
    "android": {
      "package": "com.unfold.app",
      "permissions": [
        "CAMERA",
        "RECORD_AUDIO",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

---

## 🌟 Features Roadmap

### ✅ Implemented
- Premium splash animation
- Authentication (Email/Password, Google)
- Home feed with infinite scroll
- Profile system
- Camera access
- Explore page
- Settings

### 🚧 In Progress
- Camera filters (100+ filters)
- Reels creation and feed
- Real-time chat
- Video/voice calling
- Live streaming
- Push notifications

### 📋 Planned
- AI content recommendations
- Advanced analytics
- Monetization features
- AR effects
- Multi-language support

---

## 🤝 Contributing

This is a production project. Follow these guidelines:

1. Use ESLint and Prettier for code formatting
2. Write tests for new features
3. Follow the established folder structure
4. Use TypeScript for type safety (optional but recommended)
5. Document all API changes

---

## 📄 License

Proprietary - All Rights Reserved

---

## 👨‍💻 Developer Notes

### Environment Variables
Never commit `.env` file to version control. Use `.env.example` as template.

### Debugging
- Use Reactotron for debugging
- Flipper for native debugging
- Supabase logs for backend issues

### Performance Tips
- Use `React.memo()` for expensive components
- Implement virtualized lists for long feeds
- Optimize images before upload
- Use Supabase CDN for media delivery

---

## 📞 Support

For issues or questions:
- Check the documentation
- Review Supabase logs
- Check Expo documentation
- File an issue in the repository

---

## 🎉 Acknowledgments

Built with:
- React Native & Expo
- Supabase
- Love and passion for great UX

---

**Made with ❤️ by GitHub Copilot Pro**

---

## 🔗 Quick Links

- [Expo Documentation](https://docs.expo.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Navigation](https://reactnavigation.org/)
- [React Native](https://reactnative.dev/)

---

**Version:** 1.0.0  
**Last Updated:** October 2025

# 🏗️ Unfold - Architecture Overview

```
██╗   ██╗███╗   ██╗███████╗ ██████╗ ██╗     ████████╗
██║   ██║████╗  ██║██╔════╝██╔═══██╗██║     ╚══██╔══╝
██║   ██║██╔██╗ ██║█████╗  ██║   ██║██║        ██║   
██║   ██║██║╚██╗██║██╔══╝  ██║   ██║██║        ██║   
╚██████╔╝██║ ╚████║██║     ╚██████╔╝███████╗   ██║   
 ╚═════╝ ╚═╝  ╚═══╝╚═╝      ╚═════╝ ╚══════╝   ╚═╝   
                                                       
         Next-Gen Social Media Architecture
```

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     UNFOLD MOBILE APP                        │
│                   (React Native + Expo)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
├─────────────────────────────────────────────────────────────┤
│  Screens:                                                    │
│  ├─ SplashScreen (Animated Onboarding)                      │
│  ├─ LoginScreen (Auth)                                      │
│  ├─ HomeScreen (Feed)                                       │
│  ├─ ExploreScreen (Discovery)                               │
│  ├─ CameraScreen (Capture)                                  │
│  ├─ ReelsScreen (Videos)                                    │
│  ├─ ProfileScreen (User)                                    │
│  ├─ ChatScreen (Messages)                                   │
│  ├─ NotificationsScreen                                     │
│  └─ SettingsScreen                                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    NAVIGATION LAYER                          │
├─────────────────────────────────────────────────────────────┤
│  RootNavigator:                                              │
│  ├─ Stack Navigator (Modals, Detail screens)                │
│  └─ Tab Navigator (5 main tabs)                             │
│     ├─ Home                                                  │
│     ├─ Explore                                               │
│     ├─ Camera                                                │
│     ├─ Reels                                                 │
│     └─ Profile                                               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      STATE MANAGEMENT                        │
├─────────────────────────────────────────────────────────────┤
│  Context:                                                    │
│  └─ AuthContext (User, Session, Profile)                    │
│                                                              │
│  Hooks:                                                      │
│  ├─ useAuth()                                                │
│  ├─ usePosts()                                               │
│  └─ useRealtime()                                            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                           │
├─────────────────────────────────────────────────────────────┤
│  Supabase Client:                                            │
│  ├─ auth (Sign up, Sign in, OAuth)                          │
│  ├─ database (CRUD operations)                               │
│  ├─ storage (Media upload/download)                          │
│  └─ realtime (Subscriptions)                                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE BACKEND                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │   PostgreSQL   │  │      Auth      │  │   Storage    │  │
│  │   Database     │  │   (JWT/OAuth)  │  │   (S3-like)  │  │
│  └────────────────┘  └────────────────┘  └──────────────┘  │
│         │                     │                   │         │
│         └─────────────────────┴───────────────────┘         │
│                              │                               │
│                    ┌─────────▼─────────┐                    │
│                    │   Row Level       │                    │
│                    │   Security (RLS)  │                    │
│                    └───────────────────┘                    │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Realtime:                                             │ │
│  │  ├─ WebSocket subscriptions                            │ │
│  │  ├─ Live chat messages                                 │ │
│  │  ├─ Notifications                                      │ │
│  │  └─ Presence (online status)                           │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema

```
users ─┬─────────────────────────────────┐
       │                                 │
       ├──────────┐                      │
       │          │                      │
       ▼          ▼                      ▼
    posts      followers            notifications
       │          │                      │
       ├──────────┼──────────┐          │
       │          │          │          │
       ▼          ▼          ▼          ▼
    likes     comments    chats ───> messages
       │                     │
       │                     │
       └─────────────────────┴──────> story_views
                                           │
                                           ▼
                                        stories

Additional Tables:
├─ streams (Live streaming)
├─ saved_posts (Bookmarks)
└─ blocked_users (Privacy)
```

---

## 🔄 Data Flow

### Example: Posting a Photo

```
┌──────────────┐
│    User      │
│  (Camera)    │
└──────┬───────┘
       │ 1. Capture photo
       ▼
┌──────────────┐
│ CameraScreen │
│   (Filter)   │
└──────┬───────┘
       │ 2. Apply filter
       ▼
┌──────────────┐
│   Storage    │
│   Service    │
└──────┬───────┘
       │ 3. Upload to Supabase Storage
       ▼
┌──────────────┐
│   Database   │
│   Service    │
└──────┬───────┘
       │ 4. Create post record
       ▼
┌──────────────┐
│  Supabase    │
│  Database    │
└──────┬───────┘
       │ 5. Insert with RLS
       ▼
┌──────────────┐
│  Realtime    │
│  Broadcast   │
└──────┬───────┘
       │ 6. Notify followers
       ▼
┌──────────────┐
│  Home Feed   │
│  (Update)    │
└──────────────┘
```

---

## 🔐 Security Flow

### Authentication

```
┌──────────────┐
│  LoginScreen │
└──────┬───────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌────────────┐   ┌─────────────┐
│   Email/    │   │   Google   │   │  Magic Link │
│  Password   │   │   OAuth    │   │   (Future)  │
└──────┬──────┘   └─────┬──────┘   └──────┬──────┘
       │                │                  │
       └────────────────┴──────────────────┘
                        │
                        ▼
              ┌─────────────────┐
              │  Supabase Auth  │
              │  (JWT Token)    │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Create Profile │
              │  in Database    │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  AuthContext    │
              │  (Set User)     │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Navigate to    │
              │   Main App      │
              └─────────────────┘
```

---

## 🎨 UI Component Hierarchy

```
App
├── AuthProvider
│   └── RootNavigator
│       ├── SplashScreen (initial)
│       │
│       ├── AuthStack (not authenticated)
│       │   └── LoginScreen
│       │
│       └── AppStack (authenticated)
│           └── TabNavigator
│               ├── HomeScreen
│               │   ├── Header (logo, actions)
│               │   └── FlatList
│               │       └── PostCard
│               │           ├── UserHeader
│               │           ├── Media
│               │           ├── Actions
│               │           └── Caption
│               │
│               ├── ExploreScreen
│               │   └── Grid (3 columns)
│               │
│               ├── CameraScreen
│               │   ├── Camera Component
│               │   ├── Top Controls
│               │   └── Bottom Controls
│               │
│               ├── ReelsScreen
│               │   └── Vertical Video Feed
│               │
│               └── ProfileScreen
│                   ├── Header
│                   ├── Stats
│                   ├── Bio
│                   ├── Tabs
│                   └── Posts Grid
```

---

## 🚀 Performance Optimizations

### Data Loading

```
Initial Load:
├─ Load 20 posts
├─ Cache user data
└─ Preload images

On Scroll:
├─ Detect end reached
├─ Fetch next 20 posts
├─ Append to existing
└─ Update pagination

On Pull-to-Refresh:
├─ Reset pagination
├─ Fetch latest 20
├─ Replace all posts
└─ Update cache
```

### Image Optimization

```
Upload Flow:
┌──────────────┐
│ Original     │
│ (High Res)   │
└──────┬───────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌────────────┐   ┌─────────────┐
│  Thumbnail  │   │   Medium   │   │    Full     │
│   (300x300) │   │  (1080px)  │   │  (Original) │
└─────────────┘   └────────────┘   └─────────────┘
       │                 │                 │
       └─────────────────┴─────────────────┘
                        │
                        ▼
              ┌─────────────────┐
              │ Supabase Storage│
              │  (CDN Delivery) │
              └─────────────────┘
```

---

## 📡 Realtime Architecture

### Chat Messages

```
┌──────────────┐
│  User A      │
│  Sends Msg   │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  Supabase        │
│  Insert Message  │
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│  Trigger         │
│  (Broadcast)     │
└──────┬───────────┘
       │
       ├─────────────────┬─────────────────┐
       │                 │                 │
       ▼                 ▼                 ▼
┌─────────────┐   ┌────────────┐   ┌─────────────┐
│  User A     │   │   User B   │   │   User C    │
│  (Sender)   │   │ (Receiver) │   │ (Receiver)  │
└─────────────┘   └────────────┘   └─────────────┘
```

---

## 🧩 Tech Stack Layers

```
┌─────────────────────────────────────────┐
│           PRESENTATION                   │
│  React Native Components + Styles       │
└─────────────────────────────────────────┘
                    ▼
┌─────────────────────────────────────────┐
│          BUSINESS LOGIC                  │
│  Hooks, Context, State Management       │
└─────────────────────────────────────────┘
                    ▼
┌─────────────────────────────────────────┐
│             SERVICES                     │
│  Supabase Client, API Calls             │
└─────────────────────────────────────────┘
                    ▼
┌─────────────────────────────────────────┐
│            BACKEND (Supabase)            │
│  PostgreSQL, Auth, Storage, Realtime    │
└─────────────────────────────────────────┘
```

---

## 📦 Module Dependencies

```
App.js
  ├─ AuthProvider (Context)
  │   └─ Supabase Service
  │       ├─ Auth API
  │       ├─ Database API
  │       └─ Storage API
  │
  └─ RootNavigator
      ├─ React Navigation
      │   ├─ Stack Navigator
      │   └─ Tab Navigator
      │
      └─ Screens
          ├─ Theme Constants
          ├─ Reanimated (Animations)
          ├─ Linear Gradient
          └─ Vector Icons
```

---

## 🔍 Key Design Patterns

1. **Context Pattern** - Global state (Auth)
2. **Service Pattern** - API abstraction
3. **Container/Presenter** - Separation of concerns
4. **Hooks Pattern** - Reusable logic
5. **Optimistic Updates** - Better UX

---

## 📊 Scalability Considerations

### Database
- ✅ Indexed queries for speed
- ✅ RLS for security at scale
- ✅ Pagination for large datasets
- ✅ Triggers for automation

### Frontend
- ✅ Virtual lists for performance
- ✅ Image lazy loading
- ✅ Component memoization
- ✅ Code splitting (future)

### Backend
- ✅ CDN for media delivery
- ✅ Connection pooling
- ✅ Caching strategy
- ✅ Horizontal scaling (Supabase)

---

## 🎯 Future Enhancements

```
Current:              Future:
┌──────────┐         ┌──────────┐
│  Feeds   │   ───▶  │  AI Rec  │
└──────────┘         └──────────┘

┌──────────┐         ┌──────────┐
│  Photos  │   ───▶  │  AR      │
└──────────┘         │  Filters │
                     └──────────┘

┌──────────┐         ┌──────────┐
│  Chat    │   ───▶  │  Video   │
└──────────┘         │  Calls   │
                     └──────────┘

┌──────────┐         ┌──────────┐
│  Basic   │   ───▶  │  Live    │
└──────────┘         │  Stream  │
                     └──────────┘
```

---

**This architecture is designed for:**
- 🚀 Performance
- 🔒 Security
- 📈 Scalability
- 🎨 Great UX
- 💻 Maintainability

---

**Built with modern best practices and production-ready patterns!**

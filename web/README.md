# 🌐 Unfold - Web Application

Complete web version of the Unfold social media app with same UI/UX as React Native mobile app.

## ✨ Features

### ✅ Implemented
- **Authentication**: Login/Signup with Supabase Auth
- **Home Feed**: Posts with likes, comments, stories
- **Profile**: View profile with stats
- **Navigation**: Bottom navigation bar (same as mobile)
- **Responsive**: Works on desktop and mobile browsers
- **Dark Theme**: Consistent dark theme like mobile app

### 🚧 Coming Soon
- OTP Email Verification
- Create Posts
- Reels/Videos
- Direct Messaging
- Stories
- Comments Section
- Explore/Search
- Notifications
- Edit Profile

## 📁 Project Structure

```
web/
├── index.html              # Main HTML file
├── public/                 # Static assets
├── src/
│   ├── styles/
│   │   ├── theme.css      # Theme variables (colors, spacing)
│   │   ├── global.css     # Global styles
│   │   ├── components.css # Component styles
│   │   └── screens.css    # Screen-specific styles
│   ├── services/
│   │   └── supabase.js    # Supabase client & API
│   ├── utils/
│   │   ├── auth.js        # Auth state management
│   │   ├── toast.js       # Toast notifications
│   │   └── router.js      # Screen navigation
│   ├── components/
│   │   ├── PostCard.js    # Post card component
│   │   └── StoryCard.js   # Story card component
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── OTPScreen.js
│   │   ├── HomeScreen.js
│   │   ├── ExploreScreen.js
│   │   ├── ReelsScreen.js
│   │   ├── MessagesScreen.js
│   │   └── ProfileScreen.js
│   └── app.js             # Main app initialization
```

## 🚀 How to Run

### Option 1: Simple HTTP Server (Python)
```bash
cd web
python -m http.server 8000
```
Then open: http://localhost:8000

### Option 2: Node.js HTTP Server
```bash
cd web
npx http-server -p 8000
```
Then open: http://localhost:8000

### Option 3: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Click "Open with Live Server"

## 🎨 Design System

### Colors (Same as Mobile App)
- **Primary**: Violet (#8B5CF6), Pink (#EC4899)
- **Background**: Black (#000000)
- **Cards**: Dark Gray (#1A1A1A)
- **Text**: White (#FFFFFF)

### Typography
- **Font**: System fonts (-apple-system, Segoe UI, Roboto)
- **Sizes**: 12px - 32px
- **Weights**: 400, 500, 600, 700

### Components
- Buttons with gradients
- Input fields with focus states
- Post cards with actions
- Bottom navigation
- Toast notifications
- Modal dialogs

## 🔌 Backend Connection

### Supabase Configuration
The app connects to the same Supabase project as mobile app:
- **URL**: `https://njzgcolzukowzvvxnwus.supabase.co`
- **Tables**: users, posts, likes, comments, messages, stories, reels

### API Functions
All database operations are available through `window.dbAPI`:
- `getUserProfile(userId)`
- `createUserProfile(profile)`
- `getPosts(limit, offset)`
- `likePost(postId, userId)`
- `addComment(postId, userId, text)`
- `getChats(userId)`
- `sendMessage(chatId, senderId, text)`
- And more...

## 📱 Mobile vs Web Differences

| Feature | Mobile (React Native) | Web (HTML/CSS/JS) |
|---------|----------------------|-------------------|
| Framework | React Native + Expo | Vanilla JavaScript |
| Navigation | React Navigation | Custom Router |
| State Management | React Context | Global State Object |
| Styling | StyleSheet API | CSS Files |
| Storage | AsyncStorage | localStorage |
| Camera | expo-camera | HTML5 Media API |
| Backend | Supabase | Supabase (Same) |

## 🎯 Next Steps

1. **Complete OTP System**:
   - Implement OTP verification screen
   - Add resend functionality
   - Email template integration

2. **Create Post Feature**:
   - File upload with preview
   - Caption input
   - Filter selection
   - Upload to Supabase Storage

3. **Reels/Videos**:
   - Video player component
   - Vertical scroll
   - Auto-play functionality

4. **Messaging**:
   - Real-time chat with Supabase Realtime
   - Message input component
   - Chat list screen

5. **Stories**:
   - Story viewer modal
   - Tap to navigate
   - Progress indicators

## 🐛 Known Issues

- None currently! 🎉

## 💡 Tips

1. **Development**: Use browser DevTools for debugging
2. **Testing**: Test on Chrome, Firefox, Safari
3. **Mobile**: Use responsive mode in DevTools
4. **Performance**: Open Network tab to monitor API calls

## 🤝 Contributing

This web app mirrors the React Native mobile app. Any new features should be implemented in both platforms for consistency.

## 📄 License

Same as main Unfold project.

---

**Built with ❤️ using Vanilla JavaScript + Supabase**

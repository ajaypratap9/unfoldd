# 🚀 Quick Start Guide - Unfold Web App

## 1️⃣ Run the App

### Windows (PowerShell)
```powershell
# Go to web folder
cd "c:\Users\dell\Desktop\unfold 3\web"

# Start server (choose one method)

# Method 1: Python
python -m http.server 8000

# Method 2: Node.js
npx http-server -p 8000

# Method 3: PHP
php -S localhost:8000
```

### Then open browser:
```
http://localhost:8000
```

## 2️⃣ Test Features

### Login/Signup
1. Open http://localhost:8000
2. Click "Sign Up" tab
3. Enter:
   - Name: Your Name
   - Username: yourusername
   - Email: your@email.com
   - Password: password123
4. Click "Sign Up"
5. Then login with same email/password

### Home Feed
- After login, you'll see home screen
- Posts will load from database
- Stories at top (if any)
- Like button works
- Click profile icon to see your profile

### Profile
- Click profile tab (bottom right)
- See your stats (posts, followers, following)
- Click "Logout" to sign out

## 3️⃣ File Structure

```
web/
├── index.html          ← Start here! Open this in browser
├── src/
│   ├── styles/         ← All CSS files
│   │   ├── theme.css
│   │   ├── global.css
│   │   ├── components.css
│   │   └── screens.css
│   ├── services/
│   │   └── supabase.js ← Backend API
│   ├── utils/
│   │   ├── auth.js     ← Authentication
│   │   ├── toast.js    ← Notifications
│   │   └── router.js   ← Navigation
│   ├── components/
│   │   ├── PostCard.js
│   │   └── StoryCard.js
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── HomeScreen.js
│   │   ├── ProfileScreen.js
│   │   └── ...
│   └── app.js          ← Main initialization
└── README.md
```

## 4️⃣ Customization

### Change Colors
Edit `src/styles/theme.css`:
```css
:root {
  --color-primary-violet: #8B5CF6; /* Change this */
  --color-primary-pink: #EC4899;   /* Change this */
}
```

### Add New Screen
1. Create `src/screens/MyScreen.js`:
```javascript
window.loadMyScreen = async () => {
  const screen = document.getElementById('myscreen-screen');
  screen.innerHTML = `<h1>My Screen</h1>`;
};
```

2. Add to `index.html`:
```html
<div id="myscreen-screen" class="screen"></div>
<script src="src/screens/MyScreen.js"></script>
```

3. Add navigation button in `index.html`:
```html
<button class="nav-item" data-screen="myscreen">
  <i class="fas fa-star"></i>
  <span>My Screen</span>
</button>
```

## 5️⃣ Debug

### Open Browser Console
- **Chrome/Edge**: Press `F12` or `Ctrl+Shift+I`
- **Firefox**: Press `F12`
- **Safari**: Press `Cmd+Option+I` (Mac)

### Check Errors
```javascript
// Console will show:
✅ Supabase client initialized
🚀 Unfold Web App Starting...
✅ User authenticated: user@email.com
```

### Test API
```javascript
// In browser console:
window.authAPI.getCurrentUser()
window.dbAPI.getPosts(10)
window.authState.user
```

## 6️⃣ Common Issues

### "Can't access localhost"
- Make sure server is running
- Check port 8000 is not used by another app
- Try different port: `python -m http.server 8001`

### "Supabase error"
- Check internet connection
- Supabase credentials are already in code
- Open DevTools Network tab to see API calls

### "Login not working"
- Check Supabase Dashboard
- Make sure email confirmation is disabled
- Try with different email

### "Styles not loading"
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Check browser console for 404 errors
- Verify all CSS files exist

## 7️⃣ Deploy to Production

### Option 1: Netlify
```bash
# Deploy instantly
npx netlify-cli deploy --dir=web --prod
```

### Option 2: Vercel
```bash
# Deploy instantly
npx vercel web --prod
```

### Option 3: GitHub Pages
1. Push `web/` folder to GitHub
2. Go to Settings → Pages
3. Select `main` branch and `/web` folder
4. Done! Live at `https://yourusername.github.io/repo`

## 8️⃣ What's Working

- ✅ Login/Signup
- ✅ Home Feed
- ✅ Profile Screen
- ✅ Navigation
- ✅ Likes
- ✅ Toast Notifications

## 9️⃣ What's Next

- ⏳ OTP Verification
- ⏳ Create Post
- ⏳ Comments
- ⏳ Messaging
- ⏳ Reels
- ⏳ Stories

---

**Questions? Check README.md or console.log() everything! 😄**

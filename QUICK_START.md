# 🚀 QUICK START - Testing Your New Features

## Step 1: Run SQL Migration (5 minutes)

1. Open **Supabase Dashboard** → https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**
5. Open `add_calls_table.sql` file in VS Code
6. Copy **ALL content** (Ctrl+A, Ctrl+C)
7. Paste in SQL Editor
8. Click **Run** (or press Ctrl+Enter)
9. ✅ Success message should appear

**Verify:**
- Click **Table Editor** → Should see `calls` table

---

## Step 2: Test Voice Call (2 minutes)

### On Device 1 (User A):
1. Open app
2. Go to chat with User B
3. Click phone icon 📞
4. **Listen** → Should hear ringtone playing

### On Device 2 (User B):
1. Should see incoming call toast
2. Click **Accept** (green button)
3. **Talk for 10 seconds**
4. Click **End Call** (red button)

### Both Devices:
**Check chat - Should see:**
```
📞 Audio call started
   20:06

📞 Audio call ended • 00:10
   20:06
```

✅ **Working?** → Feature complete!
❌ **Not working?** → Check terminal for errors

---

## Step 3: Test Voice Message (1 minute)

1. Open any chat
2. **Press and HOLD** the mic button 🎤
3. Say "Testing voice message"
4. **Release** the mic button
5. Wait for upload (2-3 seconds)
6. **Tap the voice message** to play
7. Should hear your recording

✅ **Working?** → Feature complete!
❌ **Not working?** → Grant microphone permission in phone settings

---

## Step 4: Test Input Design (30 seconds)

1. Open chat
2. **Look at input bar** → Should see:
   ```
   [📷] [Message...😊] [🎤] [➕]
   ```

3. **Type "Hello"** → Should change to:
   ```
   [📷] [Hello 😊]     [✉️]
   ```
   (Voice and plus buttons disappear, send button appears)

4. **Clear text** → Buttons return:
   ```
   [📷] [Message...😊] [🎤] [➕]
   ```

✅ **Working?** → Feature complete!

---

## Step 5: Test Camera & Media (1 minute)

### Direct Camera:
1. Click **📷 camera icon** (left side)
2. Camera should open immediately
3. Take photo → Sends to chat automatically

### Media Modal:
1. Click **➕ plus icon** (right side)
2. Modal should appear with 2 options
3. Click "Photo & Video" → Gallery opens
4. Click "Camera" → Camera opens

✅ **Working?** → Feature complete!

---

## ⏱️ Quick Timeout Test (45 seconds)

1. User A calls User B
2. **Don't answer** - Just wait
3. After 45 seconds, call ends automatically
4. Check chat → Should see:
   ```
   📞 Missed voice call
   ```

✅ **Working?** → All features complete! 🎉

---

## 🐛 If Something Doesn't Work:

### Ringtone not playing?
- Check terminal for "Audio setup error"
- Try: `npm install expo-av`
- Restart app

### Voice recording not working?
- Phone Settings → Your App → Permissions → Microphone → Allow
- Try: `npm install expo-av`

### Call messages not appearing?
- Did you run SQL migration? (Step 1)
- Check Supabase → Table Editor → `calls` table exists?

### Voice message won't play?
- Check Supabase → Storage → Files uploaded?
- Bucket should be public

---

## ✅ Success Checklist:

- [ ] Call ringtone plays
- [ ] Call messages appear in chat
- [ ] Voice message records and plays
- [ ] Send button appears when typing
- [ ] Camera opens directly
- [ ] Plus modal shows options

**All checked?** → You're done! 🎊

---

## 📚 More Help:

- **Detailed testing:** See `TESTING_GUIDE.md`
- **Implementation details:** See `IMPLEMENTATION_COMPLETE.md`
- **Ringtone setup:** See `assets/ringtone-setup.txt`

---

**Total Time: ~10 minutes** ⏱️
**Result: Professional WhatsApp/Instagram-like messaging!** 🚀

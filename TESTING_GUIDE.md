# 🎯 COMPLETE TESTING GUIDE - Calling & Messaging Features

## ✅ Prerequisites

1. **SQL Migration** - Run `add_calls_table.sql` in Supabase Dashboard
2. **Two Test Accounts** - Create 2 different user accounts
3. **Permissions** - Grant camera, microphone, and media library permissions

---

## 📞 VOICE CALL FEATURES

### Test 1: Call Ringtone
**Steps:**
1. User A opens chat with User B
2. User A clicks phone icon (📞)
3. **EXPECTED:** Ringtone starts playing immediately
4. **VERIFY:** Sound is audible and loops

**If Not Working:**
- Check terminal for "Audio setup error"
- Verify expo-av is installed: `npm list expo-av`
- Check if ringtone URL is accessible: https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3

---

### Test 2: Call Accepted - Message in Chat
**Steps:**
1. User A calls User B (voice call)
2. User B sees incoming call toast
3. User B clicks "Accept" (green button)
4. Call connects (timer starts: 00:01, 00:02...)
5. User A clicks red "End Call" button
6. **Both users return to chat**

**EXPECTED MESSAGES IN CHAT:**
```
┌────────────────────────────────┐
│   📞 Audio call started        │
│           20:06                │
│                                │
│   📞 Audio call ended • 00:15  │
│           20:06                │
└────────────────────────────────┘
```

**If Not Working:**
- Open React Native debugger console
- Look for "Send message error"
- Check if `database.sendDirectMessage` is defined
- Verify messages table has `media_type` column in Supabase

---

### Test 3: Missed Call (45s Timeout)
**Steps:**
1. User A calls User B
2. **DO NOT ANSWER** - Wait 45 seconds
3. Call automatically ends

**EXPECTED MESSAGE IN CHAT:**
```
┌────────────────────────────────┐
│   📞 Missed voice call         │
│           20:08                │
└────────────────────────────────┘
```

---

### Test 4: Declined Call
**Steps:**
1. User A calls User B
2. User B sees incoming call
3. User B clicks "Decline" (red X button)

**EXPECTED MESSAGE IN CHAT:**
```
┌────────────────────────────────┐
│   📞 Declined call             │
│           20:10                │
└────────────────────────────────┘
```

---

## 📹 VIDEO CALL FEATURES

### Test 5: Video Call Messages
**Repeat Tests 2-4 but click video icon (📹) instead**

**EXPECTED MESSAGES:**
- `📹 Video call started`
- `📹 Video call ended • 02:34`
- `📹 Missed video call`
- `📹 Declined video call`

---

## 🎤 VOICE MESSAGE FEATURES

### Test 6: Record & Send Voice Message
**Steps:**
1. Open chat screen
2. **Hold down** the microphone icon (🎤)
3. **Speak for 3-5 seconds**
4. **Release** the microphone icon
5. **EXPECTED:** 
   - "Uploading voice message..." toast appears
   - Message appears in chat with waveform animation
   - Play button (▶️) visible

**If Not Working:**
- Grant microphone permission in phone settings
- Check terminal for "Start recording error"
- Verify expo-av is installed
- Check Audio.Recording permissions

---

### Test 7: Play Voice Message
**Steps:**
1. Click on a voice message (waveform with play button)
2. **EXPECTED:**
   - Play button (▶️) changes to Pause button (⏸️)
   - Audio plays from device speaker
   - Button returns to Play (▶️) when finished

**If Not Working:**
- Check if media_url is valid in message object
- Open browser and paste media_url - should download audio file
- Check Supabase storage bucket permissions
- Verify audio file uploaded correctly

---

## 📸 MESSAGE INPUT FEATURES

### Test 8: Dynamic Send Button
**Steps:**
1. Open chat
2. **Initial state:** `[📷] [Message... 😊] [🎤] [➕]`
3. **Type any text:** "Hello"
4. **EXPECTED:** Plus (➕) and mic (🎤) disappear, Send button (✉️) appears
5. **Clear text**
6. **EXPECTED:** Send button disappears, mic and plus return

---

### Test 9: Direct Camera Access
**Steps:**
1. Click camera icon (📷) in input bar
2. **EXPECTED:** Camera opens immediately (no gallery)
3. Take a photo or video
4. **EXPECTED:** Media sends directly to chat

**If Not Working:**
- Grant camera permission
- Check if `takePhoto()` function calls `launchCameraAsync`

---

### Test 10: Media Upload Modal
**Steps:**
1. Click plus icon (➕)
2. **EXPECTED:** Modal opens with 2 options:
   - 📷 Photo & Video (gallery)
   - 📸 Camera
3. Click "Photo & Video" → Gallery opens
4. Click "Camera" → Camera opens

---

## 🔍 DEBUGGING TIPS

### Check Terminal Output
```bash
# Look for these messages:
Audio setup error          → Ringtone issue
Send message error         → Call history not appearing
Start recording error      → Voice message recording issue
Play voice message error   → Audio playback issue
Upload media error         → File upload issue
```

### Check Supabase
1. Go to Table Editor → `messages`
2. Find call messages with `media_type`:
   - `call_started`
   - `call_ended`
   - `call_missed`
   - `call_declined`
3. Check `text` column has emojis: 📞 📹

### Check Storage
1. Go to Supabase Storage
2. Find voice messages: `voice_[userid]_[timestamp].m4a`
3. Click file → Should play audio in browser

---

## ❌ COMMON ISSUES & FIXES

### Issue 1: "Ringtone not playing"
**Fix:**
```javascript
// Option A: Check if soundRef.current is set
console.log('Sound loaded:', soundRef.current);

// Option B: Use built-in system sound
await Audio.Sound.createAsync(
  Audio.Sound.defaultRingtone,
  { shouldPlay: true, isLooping: true }
);
```

### Issue 2: "Call messages not appearing in chat"
**Fix:**
- Verify `add_calls_table.sql` was executed
- Check if `media_type` column exists in messages table:
```sql
ALTER TABLE messages ADD COLUMN IF NOT EXISTS media_type VARCHAR(50);
```

### Issue 3: "Voice message uploads but doesn't play"
**Fix:**
- Check Supabase storage bucket is public
- Verify `media_url` is not null
- Test URL directly in browser

### Issue 4: "Recording permission denied"
**Fix:**
```javascript
// Request permission explicitly
const { status } = await Audio.requestPermissionsAsync();
if (status !== 'granted') {
  Alert.alert('Permission needed', 'Please grant microphone access in settings');
}
```

---

## 📊 SUCCESS CHECKLIST

- [ ] Ringtone plays when making call
- [ ] Call auto-disconnects after 45 seconds
- [ ] "Audio call started" message appears
- [ ] "Audio call ended • duration" message appears
- [ ] "Missed call" message appears (no answer)
- [ ] "Declined call" message appears
- [ ] Video call messages work (📹)
- [ ] Voice message records on hold
- [ ] Voice message sends on release
- [ ] Voice message plays when clicked
- [ ] Send button appears when typing
- [ ] Camera opens directly (not gallery)
- [ ] Plus modal shows media options

---

## 🎊 ALL FEATURES WORKING?

If all checkboxes above are ✅, congratulations! Your calling and messaging system is fully functional like WhatsApp/Instagram! 🚀

Need help? Check terminal logs and Supabase dashboard for errors.

# Calling System Improvements

## ✅ Implemented Features

### 1. **Call Ringtone & Auto-Disconnect**
- ✅ Outgoing calls play ringtone sound (online URL)
- ✅ Ringtone loops until call is answered or times out
- ✅ Auto-disconnect after **45 seconds** if call not answered
- ✅ Missed call status saved to database
- ✅ Ringtone stops when call is accepted

### 2. **Call History in Chat**
Messages are automatically sent to chat like WhatsApp/Instagram:

#### Voice Calls:
- `📞 Audio call started` - When call is accepted
- `📞 Audio call ended • 02:34` - When call ends (with duration)
- `📞 Missed call` - When call times out
- `📞 Declined call` - When call is declined

#### Video Calls:
- `📹 Video call started` - When call is accepted
- `📹 Video call ended • 05:12` - When call ends (with duration)
- `📹 Missed video call` - When call times out
- `📹 Declined video call` - When call is declined

**Display Style:**
- Call messages appear **centered** in chat (gray bubble)
- Distinguished from regular messages
- Timestamp shown below

### 3. **Instagram-Style Message Input**

#### New Button Layout (Left to Right):
1. **📷 Camera Button** (Direct camera access)
2. **Message Input Field** (with emoji picker inside)
3. **🎤 Voice Message Button** (hold to record)
4. **➕ Plus Button** (photo/video upload)

#### Dynamic Behavior:
- **When typing**: Plus button disappears, **Send button appears** (gradient)
- **When empty**: Shows Voice + Plus buttons

### 4. **Direct Camera Access**
- Tap camera icon → Opens camera immediately
- Take photo/video → Sends directly to chat
- No editing step (quick send)

### 5. **Voice Messages**
- **Hold** mic button to record
- **Release** to send
- Recording indicator shows while recording (red mic icon)
- Voice messages display as: `🎤 Voice message` with play button
- Audio files uploaded to Supabase storage

### 6. **Media Upload Modal**
Plus button opens modal with options:
- 📷 Photo & Video (gallery picker)
- 📸 Camera (direct camera)

---

## 🗂️ Files Modified

### 1. **VoiceCallScreen.js**
```javascript
// Added:
- Ringtone playback (soundRef)
- Call timeout timer (45s)
- handleCallTimeout() - Sends missed call message
- handleCallEnded() - Sends call ended message with duration
- acceptCall() - Sends "call started" message
- declineCall() - Sends "declined" message
```

### 2. **VideoCallScreen.js**
```javascript
// Added:
- Same timeout and messaging system as voice calls
- Video call specific emojis (📹)
```

### 3. **ConversationDetailScreen.js**
```javascript
// Added:
- Voice recording state (recording, isRecording)
- Media options modal state (showMediaOptions)
- startRecording() - Start voice recording
- stopRecording() - Send voice message
- sendVoiceMessage() - Upload audio to storage
- Updated renderMessage() - Display call history messages
- New input bar layout (camera, voice, plus, send buttons)
- Dynamic button switching (plus ↔ send)
```

### 4. **Styles Updated**
```javascript
// New styles:
- callMessageContainer - Centered call messages
- callMessageBubble - Gray bubble for call history
- voiceMessageContainer - Voice message display
- modalOverlay - Media picker modal
- mediaOptionsContainer - Modal content
- iconButton, rightButtons - New button layout
```

---

## 📊 Database Integration

### Messages Table:
Call messages use `media_type` field:
- `call_started` - Call initiated
- `call_ended` - Call completed
- `call_missed` - Call timed out
- `call_declined` - Call rejected
- `audio` - Voice message

### Calls Table:
Auto-updates via SQL triggers:
- `started_at` - When status = 'accepted'
- `ended_at` - When status = 'ended'
- `duration_seconds` - Auto-calculated
- `status` - 'missed' after 45s timeout

---

## 🎨 UI/UX Features

### Call Messages Display:
```
┌─────────────────────────────┐
│                             │
│   📞 Audio call started     │
│        20:06                │
│                             │
│   📞 Audio call ended       │
│         • 02:34             │
│        20:08                │
│                             │
└─────────────────────────────┘
```

### Input Bar Design:
```
┌──────────────────────────────────┐
│ 📷  [Message...  😊]  🎤  ➕     │  (Empty)
│ 📷  [Typing text 😊]  ➤         │  (Typing)
└──────────────────────────────────┘
```

---

## 🔧 Technical Implementation

### Ringtone System:
```javascript
// Online ringtone URL (no local file needed)
const ringtone = 'https://www.soundjay.com/phone/sounds/phone-calling-1.mp3';

// Play with loop
const { sound } = await Audio.Sound.createAsync(
  { uri: ringtone },
  { shouldPlay: true, isLooping: true, volume: 0.5 }
);
```

### Call Timeout:
```javascript
const CALL_TIMEOUT = 45000; // 45 seconds

timeoutRef.current = setTimeout(async () => {
  if (callStatus !== 'connected') {
    await handleCallTimeout();
  }
}, CALL_TIMEOUT);
```

### Voice Recording:
```javascript
// Hold to record
onPressIn={startRecording}

// Release to send
onPressOut={stopRecording}
```

---

## 🎯 Next Steps

### To Test:
1. ✅ Make a voice call → Check chat for "Audio call started"
2. ✅ Let call ring 45s → Check for "Missed call" message
3. ✅ Accept call and end after 2 min → Check "ended • 02:00"
4. ✅ Hold mic button → Record voice message
5. ✅ Type message → Plus button should hide, send button appears
6. ✅ Tap camera icon → Camera opens directly
7. ✅ Tap plus icon → Modal with gallery/camera options

### SQL Migration Required:
Run `add_calls_table.sql` in Supabase Dashboard to enable call tracking.

---

## 📝 Notes

- **Ringtone**: Uses online URL (no local file needed)
- **Call Duration**: Formatted as MM:SS (e.g., "02:34")
- **Voice Messages**: Stored in Supabase storage as `.m4a` files
- **Camera Access**: Direct capture without editing
- **Send Button**: Only shows when text input has content

---

## 🐛 Known Limitations

1. Voice message playback UI (play button shown, but playback not implemented)
2. Ringtone uses online URL (may have latency on slow connections)
3. No push notifications for calls when app is closed
4. No actual WebRTC audio/video streaming (signaling only)

---

**Implementation Date**: October 25, 2025
**Status**: ✅ Complete and Ready for Testing

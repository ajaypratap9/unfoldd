# DeepAR Setup Guide for React Native

## Step 1: Get DeepAR API Key

1. Go to [DeepAR Developer Portal](https://developer.deepar.ai/)
2. Sign up or log in to your account
3. Create a new project
4. Copy your **License Key** (API Key)

## Step 2: Install iOS Dependencies (if building for iOS)

```bash
cd ios
pod install
cd ..
```

## Step 3: Configure Android (android/app/build.gradle)

Add to `android` block:
```gradle
packagingOptions {
    pickFirst 'lib/arm64-v8a/libc++_shared.so'
    pickFirst 'lib/x86/libc++_shared.so'
    pickFirst 'lib/x86_64/libc++_shared.so'
    pickFirst 'lib/armeabi-v7a/libc++_shared.so'
}
```

## Step 4: Add Camera Permissions

### iOS (ios/YourApp/Info.plist)
```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access to apply AR filters</string>
<key>NSMicrophoneUsageDescription</key>
<string>We need microphone access to record videos</string>
```

### Android (android/app/src/main/AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-feature android:name="android.hardware.camera" />
<uses-feature android:name="android.hardware.camera.autofocus" />
```

## Step 5: Update DeepARCameraScreen.js

Replace `"your-deepar-api-key-here"` with your actual API key on line 312:

```javascript
<DeepAR
  ref={deepARRef}
  style={styles.camera}
  apiKey="YOUR_ACTUAL_API_KEY_HERE"  // <-- Replace this
  position={facing}
  videoWarmup={true}
/>
```

## Step 6: Download DeepAR Effects

DeepAR effects need to be downloaded and placed in your project:

1. Go to [DeepAR Effects Repository](https://github.com/DeepARSDK/quickstart-react-native/tree/master/effects)
2. Download the effects you want to use
3. Create a folder: `assets/deepar-effects/`
4. Place the downloaded `.deepar` files in this folder

### Update filter paths in DeepARCameraScreen.js:

For each filter, update the `path` property to point to your downloaded effects:

```javascript
{
  id: 'aviators',
  name: 'Aviators',
  icon: '🕶️',
  slot: 'effect',
  path: 'file:///android_asset/deepar-effects/aviators.deepar', // Android
  // path: require('../../assets/deepar-effects/aviators.deepar'), // iOS
},
```

## Available DeepAR Effects

The following effects are available in the DeepAR SDK:

### Face Filters
- `aviators` - Sunglasses
- `beard` - Beard overlay
- `dalmatian` - Dog filter
- `flowers` - Flower crown
- `koala` - Koala face
- `lion` - Lion face
- `makeup` - Makeup effects
- `neon_devil_horns` - Devil horns
- `pixel_hearts` - Heart eyes
- `rainbow` - Rainbow vomit
- `sleepy` - Sleepy face
- `snail` - Snail antenna
- `tiger` - Tiger face
- `viking_helmet` - Viking helmet

### Beauty Filters
- `beauty` - Basic beautification
- `beautification` - Advanced beauty
- `skin_smoothing` - Skin smoothing

### Background Effects
- `background_segmentation` - Blur background
- `fire` - Fire effect
- `snow` - Snow effect
- `heart` - Hearts effect

### Color Filters
- `filmcolorperfection` - Film look
- `bleachbypass` - Bleach effect
- `drawingmanga` - Manga style
- `tv80` - Retro TV effect

## Alternative: Use Custom Filter URIs

If you don't want to download effects, you can use online effect URLs:

```javascript
{
  id: 'aviators',
  name: 'Aviators',
  icon: '🕶️',
  slot: 'effect',
  path: 'https://cdn.example.com/effects/aviators.deepar',
},
```

## Troubleshooting

### Error: "DeepAR license key is invalid"
- Double-check your API key
- Make sure you've created a project in DeepAR dashboard
- Verify the key is copied correctly without extra spaces

### Error: "Effect not found"
- Download the effect files from DeepAR
- Place them in `assets/deepar-effects/`
- Update the path in the filter configuration

### Camera not showing
- Check camera permissions in app settings
- Request permissions at runtime
- Verify DeepAR component is rendered

### Build errors on iOS
- Run `pod install` in ios folder
- Clean build: `cd ios && rm -rf Pods Podfile.lock && pod install`

### Build errors on Android
- Add packaging options to `android/app/build.gradle`
- Sync Gradle files
- Clean build: `cd android && ./gradlew clean`

## Performance Tips

1. **Use front camera by default** - DeepAR performs better with front camera
2. **Enable videoWarmup** - Improves initialization time
3. **Limit active filters** - Don't switch filters too quickly
4. **Test on real devices** - Emulators may not support AR features

## Free Alternative: Expo Camera + Manual Filters

If you don't want to use DeepAR (paid service), you can use the existing CameraScreen with manual color filters. The current implementation already has basic filters in ReelEditorScreen.

DeepAR provides:
✅ Real-time AR face filters
✅ Face tracking and segmentation
✅ Beauty effects
✅ Background effects
✅ Professional quality

Manual filters provide:
✅ Color grading (vintage, cool, warm, etc.)
✅ Basic image adjustments
✅ Free to use
❌ No AR face tracking
❌ No real-time effects

Choose based on your budget and requirements!

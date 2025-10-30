# 🚀 Complete Setup Checklist

Before testing your app with all the new features, complete these critical steps:

## ⚠️ CRITICAL: Run SQL Migrations

You **MUST** run these SQL migrations in your Supabase database before the app will work properly:

### Step 1: Open Supabase SQL Editor

1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar

### Step 2: Run Migrations in Order

Copy and paste each file's content into the SQL Editor and click "Run":

#### 1. **Add Metadata Column** (REQUIRED for reel uploads)
📁 File: `supabase/add_metadata_column.sql`

```sql
-- Add metadata column to posts table for storing video editing data
ALTER TABLE posts ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Add index for metadata queries
CREATE INDEX IF NOT EXISTS idx_posts_metadata ON posts USING GIN(metadata);

COMMENT ON COLUMN posts.metadata IS 'Stores video editing metadata like text overlays, filters, trim data, etc.';
```

**Why:** Fixes the "Could not find the 'metadata' column" error when uploading reels.

---

#### 2. **Add Likes Table** (REQUIRED for post likes)
📁 File: `supabase/add_likes_table.sql`

Run the entire contents of this file (61 lines). It creates:
- `likes` table
- RLS policies for security
- Trigger to update `likes_count` on posts
- Function to auto-update counts

**Why:** Enables users to like posts.

---

#### 3. **Add Comments Table** (REQUIRED for post comments)
📁 File: `supabase/add_comments_table.sql`

Run the entire contents of this file (81 lines). It creates:
- `comments` table
- RLS policies for security
- Trigger to update `comments_count` on posts
- Function to auto-update counts

**Why:** Enables users to comment on posts.

---

#### 4. **Add Post Interactions** (REQUIRED for save/archive/hide)
📁 File: `supabase/add_post_interactions.sql`

Run the entire contents of this file (73 lines). It creates:
- `saved_posts` table (for saved posts)
- `hidden_posts` table (for hidden posts)
- `is_archived` and `archived_at` columns on posts
- Automatic deletion of posts after 30 days in archive
- RLS policies for all tables

**Why:** Enables save, archive, hide, and restore functionality.

---

### Step 3: Verify Migrations

After running all migrations, verify in Supabase:

1. Go to **Table Editor**
2. Check `posts` table has:
   - ✅ `metadata` column (type: JSONB)
   - ✅ `is_archived` column (type: boolean)
   - ✅ `archived_at` column (type: timestamp)
   - ✅ `likes_count` column
   - ✅ `comments_count` column

3. Check these tables exist:
   - ✅ `likes`
   - ✅ `comments`
   - ✅ `saved_posts`
   - ✅ `hidden_posts`

---

## 📦 Dependencies Already Installed

These packages are already installed (no action needed):

✅ `react-native-deepar` - For AR filters (optional advanced feature)  
✅ `expo-camera` - Camera functionality  
✅ `expo-av` - Video playback  
✅ `@react-native-community/slider` - Video editor sliders  
✅ `expo-image-picker` - Gallery picker  

---

## 🎨 Features Ready to Test

After running the SQL migrations, you can test:

### 1. Camera Filters ✅
- Open Camera tab
- Select any of 20 filters
- Take photo/video with filter
- Filter applies in real-time

### 2. Post Interactions ✅
- Like posts (heart button)
- Comment on posts
- Save posts (bookmark button)
- Share posts (DM, story, copy link)
- Hide posts (from others' posts)

### 3. Archive System ✅
- Archive your own posts (3-dot menu)
- View archived posts (Archive screen in Settings)
- Restore posts within 30 days
- Permanent delete option
- Auto-delete after 30 days

### 4. Reel Creation ✅
- Record/pick video
- Edit in ReelEditor:
  - Trim video
  - Add text overlays
  - Apply filters (6 options)
  - Adjust speed (0.5x - 2x)
  - Control volume
- Add caption, hashtags, tags
- Upload with all editing data saved

### 5. Stories ✅
- Upload story with filters
- View stories
- Story ring indicators

---

## 🧪 Test Flow

### Test 1: Create a Post with Filter
1. Open app → Click **Camera** tab
2. Select **Vintage** filter (📷)
3. Take a photo
4. Add caption in CreatePost
5. Upload
6. See post in your profile with filter applied

### Test 2: Like and Comment
1. Go to **Home** tab
2. Find any post
3. Click ❤️ to like
4. Click 💬 to comment
5. Type comment and submit
6. See like/comment counts update

### Test 3: Archive and Restore
1. Go to **Profile** tab
2. Click on your post
3. Click 3-dot menu → **Archive**
4. Post disappears from profile
5. Go to **Settings** → **Archive**
6. Click **Restore** button
7. Post reappears in profile

### Test 4: Create a Reel
1. Click **Camera** tab
2. Select **Reel** mode
3. Record or pick video
4. Edit in ReelEditor:
   - Click **Text** → Add text "Hello World"
   - Click **Filter** → Select "Vintage"
   - Click **Speed** → Select 1.5x
5. Click **Next**
6. Add caption and hashtags
7. Click **Upload**
8. See reel in profile

---

## ⚠️ Common Errors & Fixes

### Error: "Could not find the 'metadata' column"
**Fix:** Run migration #1 (add_metadata_column.sql)

### Error: "Policy already exists"
**Fix:** Migrations use `DROP POLICY IF EXISTS`, so just run again

### Error: "relation 'likes' does not exist"
**Fix:** Run migration #2 (add_likes_table.sql)

### Error: Posts not loading
**Fix:** Check Supabase RLS policies are enabled

### Camera not showing filters
**Fix:** Verify EnhancedCameraScreen is active in RootNavigator

---

## 🎯 Final Checklist

Before running your app:

- [ ] Run all 4 SQL migrations in Supabase
- [ ] Verify tables exist in Supabase Table Editor
- [ ] Verify `metadata` column exists on `posts` table
- [ ] Run `npx expo start --clear` to clear cache
- [ ] Test camera filters
- [ ] Test post interactions
- [ ] Test archive system
- [ ] Test reel creation

---

## 📝 Quick Commands

```bash
# Clear cache and start
npx expo start --clear

# Or just start
npx expo start

# Run on specific platform
npx expo start --ios
npx expo start --android
```

---

## 🎊 You're Ready!

Once you've run the SQL migrations, everything will work perfectly! 🚀

### Priority Order:
1. **FIRST:** Run SQL migrations (15 minutes)
2. **THEN:** Test camera filters (instant)
3. **THEN:** Test all post interactions (5 minutes)
4. **FINALLY:** Create a test reel (5 minutes)

Total setup time: ~25 minutes

---

## 📚 Documentation Reference

- `FILTERS_QUICKSTART.md` - Quick guide to camera filters
- `CAMERA_FILTERS_IMPLEMENTATION.md` - Full filter details
- `DEEPAR_SETUP.md` - Advanced AR filters (optional)
- `IMPLEMENTATION_SUMMARY.md` - Complete feature list
- `supabase/*.sql` - All SQL migration files

---

## 💡 Need Help?

If you encounter any issues:
1. Check error message
2. Verify SQL migrations are run
3. Check Supabase logs
4. Clear Expo cache: `npx expo start --clear`
5. Restart app completely

**Most common issue:** Forgetting to run SQL migrations! 
**Solution:** Run all 4 migrations in order above ⬆️

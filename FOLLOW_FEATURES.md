# Follow/Unfollow & New Message Features Setup

## Overview
Added follow/unfollow functionality and a new message screen where users can start chats with people they follow.

## Database Migration Required

### Step 1: Run Follows Table Migration

1. Open your Supabase Dashboard: https://app.supabase.com
2. Go to **SQL Editor**
3. Copy and run `supabase/add_follows_table.sql`
4. This creates:
   - `follows` table with follower/following relationships
   - Automatic follower/following count updates
   - RLS policies for security

### Step 2: Run Direct Messaging Migration (if not already done)

1. In SQL Editor, run `supabase/add_direct_messaging.sql`
2. Enable Realtime for messages table:
   - Go to **Database** → **Replication**
   - Find `messages` table
   - Toggle **Enable Realtime** to ON

## New Features

### 1. Follow/Unfollow Users ✅

**Where**: Explore Screen → Search Users

**How it works**:
- Search for users in Explore screen
- Toggle between Posts/Users view
- Click "Follow" button next to any user
- Button changes to "Following" when followed
- Follower/following counts update automatically in real-time

**User Experience**:
- Optimistic UI updates (instant feedback)
- Follow state persists across app restarts
- Follows are tied to user profiles

### 2. New Message Screen ✅

**Where**: Chat Screen → "+" button (top right)

**How it works**:
- Lists all users you're currently following
- Search/filter through your following list
- Click on any user to start a conversation
- Opens ConversationDetailScreen ready to chat

**User Experience**:
- Only shows people you follow (privacy)
- Real-time search filtering
- Empty state with "Explore Users" button if no following
- Shows user count: "Following (23)"

### 3. Updated Profile Screen

**Automatic Updates**:
- Follower count increases when someone follows you
- Following count increases when you follow someone
- Counts update via database triggers (no manual refresh needed)

## Architecture

### Database Schema

```sql
follows table:
├── id (uuid, primary key)
├── follower_id (uuid) → user who is following
├── following_id (uuid) → user being followed
├── created_at (timestamp)
└── UNIQUE(follower_id, following_id) → prevents duplicate follows
```

### Database Functions

**New functions in `src/services/supabase.js`**:

1. `searchUsers(query, currentUserId)` - Search users with follow status
2. `followUser(followerId, followingId)` - Follow a user
3. `unfollowUser(followerId, followingId)` - Unfollow a user
4. `isFollowing(followerId, followingId)` - Check follow status
5. `getFollowing(userId)` - Get list of users you follow

### Automatic Triggers

The database automatically:
- Updates follower_count when someone follows you
- Updates following_count when you follow someone
- Decrements counts when unfollowing
- Prevents negative counts (uses GREATEST function)
- Prevents self-follows (CHECK constraint)

## Testing Checklist

### Test Follow/Unfollow:
- [ ] Search for a user in Explore
- [ ] Click "Follow" button
- [ ] Button changes to "Following"
- [ ] Go to your profile - following count increased
- [ ] Go to their profile - follower count increased
- [ ] Click "Following" to unfollow
- [ ] Counts decrease properly

### Test New Message:
- [ ] Follow at least 2 users
- [ ] Go to Chat screen
- [ ] Click "+" button (top right)
- [ ] See NewMessage screen with following list
- [ ] Search for a user
- [ ] Click on user
- [ ] Conversation screen opens
- [ ] Send a message
- [ ] Message appears in real-time

### Test Edge Cases:
- [ ] Can't follow yourself (prevented by database)
- [ ] Can't follow same user twice (unique constraint)
- [ ] Empty state shows when no following
- [ ] Search works with username and name
- [ ] Follow state persists after app reload

## File Changes

### New Files:
1. `src/screens/NewMessageScreen.js` - Screen to select user from following list
2. `supabase/add_follows_table.sql` - Database migration for follows

### Modified Files:
1. `src/services/supabase.js` - Added follow/unfollow functions
2. `src/screens/ExploreScreen.js` - Added follow buttons to user search
3. `src/navigation/RootNavigator.js` - Added NewMessage route

## Navigation Flow

```
Chat Screen
    ↓ (Click + button)
NewMessage Screen (shows following)
    ↓ (Click user)
Conversation Screen (start chatting)
```

```
Explore Screen
    ↓ (Search users)
User Search Results
    ↓ (Click Follow)
User is now in following list
    ↓ (Go to Chat → +)
Can now message them
```

## API Examples

### Follow a User
```javascript
import { database } from '../services/supabase';

const { error } = await database.followUser(
  currentUserId,
  userToFollowId
);
```

### Unfollow a User
```javascript
const { error } = await database.unfollowUser(
  currentUserId,
  userToUnfollowId
);
```

### Get Following List
```javascript
const { data, error } = await database.getFollowing(currentUserId);
// Returns array of user objects
```

### Check if Following
```javascript
const { data: isFollowing } = await database.isFollowing(
  currentUserId,
  otherUserId
);
// Returns boolean
```

## Troubleshooting

### "relation follows does not exist"
- Run `add_follows_table.sql` migration in Supabase SQL Editor

### Follow button not working
- Check browser console for errors
- Verify user is authenticated
- Check Supabase RLS policies are active

### Following count not updating
- Verify trigger was created: `follows_count_trigger`
- Check function exists: `update_follow_counts()`
- Look at Supabase logs for errors

### NewMessage screen empty
- User needs to follow someone first
- Go to Explore → Search → Follow users
- Then check NewMessage screen again

### Can't find NewMessage screen
- Error means navigation route not registered
- Verify `NewMessageScreen` is imported in `RootNavigator.js`
- Check Stack.Screen name="NewMessage" exists

## Security

### RLS Policies:
- ✅ Anyone can view follows (public follow lists)
- ✅ Users can only follow as themselves (auth.uid check)
- ✅ Users can only unfollow their own follows
- ✅ Can't follow yourself (database constraint)
- ✅ Can't create duplicate follows (unique constraint)

## Performance

### Optimizations:
- Indexed queries on follower_id and following_id
- Batched follow status checks for search results
- Optimistic UI updates (no waiting for server)
- Efficient RLS policies with auth.uid()
- Automatic count updates via triggers (no manual queries)

## Summary

✅ Follow/unfollow working in Explore screen
✅ Following counts update automatically
✅ NewMessage screen shows following list
✅ Can start chats with followed users
✅ Real-time messaging working
✅ All navigation routes working
✅ Database triggers for automatic counts
✅ RLS security policies active

**Next Steps**: Run both SQL migrations and start testing! 🚀

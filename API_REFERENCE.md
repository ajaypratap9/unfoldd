# 🔌 Unfold - API Reference Guide

## 📋 Table of Contents
- [Authentication API](#authentication-api)
- [Database API](#database-api)
- [Storage API](#storage-api)
- [Realtime API](#realtime-api)

---

## 🔐 Authentication API

### Import
```javascript
import { auth } from './src/services/supabase';
```

### Sign Up
```javascript
const { data, error } = await auth.signUp(
  'user@example.com',
  'password123',
  {
    name: 'John Doe',
    username: 'johndoe'
  }
);
```

### Sign In
```javascript
const { data, error } = await auth.signIn(
  'user@example.com',
  'password123'
);
```

### Sign In with Google
```javascript
const { data, error } = await auth.signInWithOAuth('google');
```

### Sign Out
```javascript
const { error } = await auth.signOut();
```

### Get Current Session
```javascript
const { session, error } = await auth.getSession();
```

### Get Current User
```javascript
const { user, error } = await auth.getCurrentUser();
```

### Reset Password
```javascript
const { data, error } = await auth.resetPassword('user@example.com');
```

### Update User
```javascript
const { data, error } = await auth.updateUser({
  data: { displayName: 'New Name' }
});
```

---

## 🗄️ Database API

### Import
```javascript
import { database } from './src/services/supabase';
```

### User Operations

#### Get User Profile
```javascript
const { data, error } = await database.getUserProfile(userId);
```

#### Create User Profile
```javascript
const { data, error } = await database.createUserProfile({
  id: 'uuid',
  email: 'user@example.com',
  name: 'John Doe',
  username: 'johndoe',
  avatar_url: null,
  bio: 'Hello world!'
});
```

#### Update User Profile
```javascript
const { data, error } = await database.updateUserProfile(userId, {
  bio: 'Updated bio',
  avatar_url: 'https://...'
});
```

### Post Operations

#### Get Feed Posts
```javascript
const { data, error } = await database.getFeedPosts(limit, offset);
// Example: getFeedPosts(20, 0) - First 20 posts
// Example: getFeedPosts(20, 20) - Next 20 posts
```

#### Get User Posts
```javascript
const { data, error } = await database.getUserPosts(userId);
```

#### Create Post
```javascript
const { data, error } = await database.createPost({
  user_id: 'uuid',
  media_url: 'https://...',
  caption: 'My awesome post!',
  type: 'photo', // 'photo', 'video', or 'reel'
  filter: 'vivid',
  location: 'New York, NY',
  hashtags: ['travel', 'photography']
});
```

#### Delete Post
```javascript
const { error } = await database.deletePost(postId);
```

### Like Operations

#### Like Post
```javascript
const { data, error } = await database.likePost(postId, userId);
```

#### Unlike Post
```javascript
const { error } = await database.unlikePost(postId, userId);
```

### Comment Operations

#### Get Post Comments
```javascript
const { data, error } = await database.getPostComments(postId);
```

#### Add Comment
```javascript
const { data, error } = await database.addComment({
  post_id: 'uuid',
  user_id: 'uuid',
  text: 'Great photo!',
  parent_id: null // null for top-level, or comment_id for reply
});
```

### Follow Operations

#### Follow User
```javascript
const { data, error } = await database.followUser(
  userToFollowId,
  currentUserId
);
```

#### Unfollow User
```javascript
const { error } = await database.unfollowUser(
  userToUnfollowId,
  currentUserId
);
```

### Chat Operations

#### Get User Chats
```javascript
const { data, error } = await database.getUserChats(userId);
```

#### Get Chat Messages
```javascript
const { data, error } = await database.getChatMessages(chatId);
```

#### Send Message
```javascript
const { data, error } = await database.sendMessage({
  chat_id: 'uuid',
  sender_id: 'uuid',
  text: 'Hello!',
  media_url: null,
  media_type: null
});
```

### Notification Operations

#### Get Notifications
```javascript
const { data, error } = await database.getNotifications(userId);
```

#### Mark Notification as Read
```javascript
const { error } = await database.markNotificationRead(notificationId);
```

---

## 📦 Storage API

### Import
```javascript
import { storage } from './src/services/supabase';
```

### Upload File
```javascript
const file = {
  uri: 'file://path/to/image.jpg',
  type: 'image/jpeg',
  name: 'image.jpg'
};

const { data, error } = await storage.uploadFile(
  'posts',              // bucket name
  `${userId}/photo.jpg`, // path
  file
);
```

### Get Public URL
```javascript
const url = storage.getPublicUrl('posts', 'user123/photo.jpg');
// Returns: https://xxx.supabase.co/storage/v1/object/public/posts/user123/photo.jpg
```

### Delete File
```javascript
const { error } = await storage.deleteFile('posts', 'user123/photo.jpg');
```

---

## 📡 Realtime API

### Import
```javascript
import { realtime } from './src/services/supabase';
```

### Subscribe to Table Changes
```javascript
const channel = realtime.subscribeToTable(
  'posts',           // table name
  (payload) => {     // callback
    console.log('Change detected!', payload);
  },
  '*'               // event type: '*', 'INSERT', 'UPDATE', 'DELETE'
);

// Later, unsubscribe:
realtime.unsubscribe(channel);
```

### Subscribe to Chat Messages
```javascript
const channel = realtime.subscribeToChatMessages(
  chatId,
  (payload) => {
    console.log('New message:', payload.new);
  }
);

// Unsubscribe when done:
realtime.unsubscribe(channel);
```

### Example: Real-time Likes
```javascript
useEffect(() => {
  const channel = realtime.subscribeToTable(
    'likes',
    (payload) => {
      if (payload.eventType === 'INSERT') {
        // New like added
        updateLikeCount(payload.new.post_id);
      }
    },
    'INSERT'
  );

  return () => realtime.unsubscribe(channel);
}, []);
```

---

## 🎯 useAuth Hook

### Import
```javascript
import { useAuth } from './src/context/AuthContext';
```

### Usage
```javascript
function MyComponent() {
  const {
    user,              // Current user object
    profile,           // User profile from database
    session,           // Current session
    loading,           // Loading state
    signUp,            // Sign up function
    signIn,            // Sign in function
    signInWithGoogle,  // Google OAuth
    signOut,           // Sign out function
    updateProfile,     // Update profile function
    resetPassword,     // Reset password function
    isAuthenticated    // Boolean: user logged in?
  } = useAuth();

  if (loading) return <Loading />;
  
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <HomeScreen />;
}
```

### Examples

#### Sign Up
```javascript
const handleSignUp = async () => {
  const result = await signUp(
    email,
    password,
    name,
    username
  );
  
  if (result.success) {
    console.log('Signed up!', result.data);
  } else {
    console.error('Error:', result.error);
  }
};
```

#### Sign In
```javascript
const handleSignIn = async () => {
  const result = await signIn(email, password);
  
  if (result.success) {
    console.log('Logged in!');
  } else {
    Alert.alert('Error', result.error);
  }
};
```

#### Update Profile
```javascript
const handleUpdateProfile = async () => {
  const result = await updateProfile({
    bio: 'New bio text',
    avatar_url: 'https://...'
  });
  
  if (result.success) {
    console.log('Profile updated!');
  }
};
```

---

## 🎨 Theme Constants

### Import
```javascript
import { COLORS, FONTS, SPACING, RADIUS } from './src/constants/theme';
```

### Colors
```javascript
// Brand gradients
COLORS.gradients.primary // ['#8B5CF6', '#EC4899', '#F59E0B']

// Primary colors
COLORS.primary.violet    // '#8B5CF6'
COLORS.primary.pink      // '#EC4899'
COLORS.primary.gold      // '#F59E0B'
COLORS.primary.cyan      // '#06B6D4'

// Theme colors
COLORS.black             // '#000000'
COLORS.white             // '#FFFFFF'
COLORS.dark.bg           // '#000000'
COLORS.dark.card         // '#1A1A1A'
COLORS.dark.border       // '#2A2A2A'

// Grays
COLORS.gray[50]          // Lightest
COLORS.gray[500]         // Medium
COLORS.gray[900]         // Darkest

// Semantic
COLORS.success           // '#10B981'
COLORS.error             // '#EF4444'
```

### Fonts
```javascript
FONTS.sizes.xs           // 12
FONTS.sizes.base         // 16
FONTS.sizes.xl           // 20
FONTS.sizes['2xl']       // 24

FONTS.weights.regular    // '400'
FONTS.weights.semibold   // '600'
FONTS.weights.bold       // '700'
```

### Spacing
```javascript
SPACING.xs               // 4
SPACING.sm               // 8
SPACING.base             // 16
SPACING.xl               // 24
SPACING['2xl']           // 32
```

### Border Radius
```javascript
RADIUS.sm                // 8
RADIUS.md                // 12
RADIUS.lg                // 16
RADIUS.full              // 9999
```

### Usage Example
```javascript
const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.black,
    padding: SPACING.base,
  },
  card: {
    backgroundColor: COLORS.dark.card,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  }
});
```

---

## 🧩 Common Patterns

### Infinite Scroll Feed
```javascript
const [posts, setPosts] = useState([]);
const [page, setPage] = useState(0);
const [hasMore, setHasMore] = useState(true);

const loadMore = async () => {
  const { data } = await database.getFeedPosts(20, page * 20);
  setPosts([...posts, ...data]);
  setPage(page + 1);
  setHasMore(data.length === 20);
};

<FlatList
  data={posts}
  onEndReached={loadMore}
  onEndReachedThreshold={0.5}
/>
```

### Optimistic Like
```javascript
const handleLike = async (postId) => {
  // Update UI immediately
  setPosts(posts.map(post => 
    post.id === postId 
      ? { ...post, isLiked: true, like_count: post.like_count + 1 }
      : post
  ));

  // Then sync with server
  const { error } = await database.likePost(postId, userId);
  
  if (error) {
    // Revert on error
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, isLiked: false, like_count: post.like_count - 1 }
        : post
    ));
  }
};
```

### Image Upload with Progress
```javascript
const uploadImage = async (imageUri) => {
  const filename = `${userId}/${Date.now()}.jpg`;
  
  const { data, error } = await storage.uploadFile(
    'posts',
    filename,
    {
      uri: imageUri,
      type: 'image/jpeg',
      name: filename
    }
  );

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  return storage.getPublicUrl('posts', filename);
};
```

---

## 🔍 Error Handling

All API methods return `{ data, error }`:

```javascript
const { data, error } = await database.getUserProfile(userId);

if (error) {
  console.error('Error:', error.message);
  Alert.alert('Error', error.message);
  return;
}

// Use data
console.log('Profile:', data);
```

---

## 📊 Response Formats

### User Object
```javascript
{
  id: 'uuid',
  email: 'user@example.com',
  name: 'John Doe',
  username: 'johndoe',
  avatar_url: 'https://...',
  bio: 'Hello!',
  is_verified: false,
  follower_count: 123,
  following_count: 456,
  post_count: 78,
  created_at: '2025-01-01T00:00:00Z'
}
```

### Post Object
```javascript
{
  id: 'uuid',
  user_id: 'uuid',
  media_url: 'https://...',
  caption: 'My post',
  type: 'photo',
  filter: 'vivid',
  like_count: 42,
  comment_count: 5,
  created_at: '2025-01-01T00:00:00Z',
  users: {
    id: 'uuid',
    name: 'John Doe',
    username: 'johndoe',
    avatar_url: 'https://...',
    is_verified: false
  }
}
```

---

## 🎯 Best Practices

1. **Always handle errors:**
   ```javascript
   const { data, error } = await api.call();
   if (error) handleError(error);
   ```

2. **Use optimistic updates for better UX:**
   ```javascript
   // Update UI first, then sync
   ```

3. **Clean up realtime subscriptions:**
   ```javascript
   useEffect(() => {
     const channel = realtime.subscribe(...);
     return () => realtime.unsubscribe(channel);
   }, []);
   ```

4. **Validate input before API calls:**
   ```javascript
   if (!email || !password) return;
   ```

5. **Use pagination for large datasets:**
   ```javascript
   getFeedPosts(20, page * 20);
   ```

---

## 🔒 Security Notes

- ✅ Never expose API keys in code
- ✅ Use environment variables (`.env`)
- ✅ All database operations go through RLS
- ✅ User can only access their own data
- ✅ Validate all inputs
- ✅ Sanitize user-generated content

---

## 📞 Support

For questions about the API:
1. Check this reference
2. Review `src/services/supabase.js`
3. Check Supabase documentation

---

**Complete API reference for the Unfold social media app!**

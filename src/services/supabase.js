import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://njzgcolzukowzvvxnwus.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qemdjb2x6dWtvd3p2dnhud3VzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyNDQzNzEsImV4cCI6MjA3NjgyMDM3MX0.MD77fWAQO1XsBMvsDF6iGiM6vGI_rmySy9VJ18O5JsE';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not found. Please configure .env file.');
}

/**
 * Supabase client instance with AsyncStorage for session persistence
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * Auth helpers
 */
export const auth = {
  /**
   * Sign up with email and password
   */
  signUp: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    
    return { data, error };
  },

  /**
   * Sign in with email and password
   */
  signIn: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Sign in with OAuth provider (Google, Apple, etc.)
   */
  signInWithOAuth: async (provider) => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
      });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Sign out
   */
  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get current user session
   */
  getSession: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return { session, error: null };
    } catch (error) {
      return { session: null, error };
    }
  },

  /**
   * Get current user
   */
  getCurrentUser: async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      return { user, error: null };
    } catch (error) {
      return { user: null, error };
    }
  },

  /**
   * Reset password
   */
  resetPassword: async (email) => {
    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update user metadata
   */
  updateUser: async (attributes) => {
    try {
      const { data, error } = await supabase.auth.updateUser(attributes);
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

/**
 * Database helpers
 */
export const database = {
  /**
   * Get user profile by ID
   */
  getUserProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Create user profile
   */
  createUserProfile: async (profile) => {
    try {
      // Try to insert first
      const { data, error } = await supabase
        .from('users')
        .insert([profile])
        .select()
        .single();
      
      // If duplicate key error, try to update instead
      if (error && error.code === '23505') {
        const { data: updatedData, error: updateError } = await supabase
          .from('users')
          .update(profile)
          .eq('id', profile.id)
          .select()
          .single();
        
        if (updateError) throw updateError;
        return { data: updatedData, error: null };
      }
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update user profile
   */
  updateUserProfile: async (userId, updates) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get posts for feed (paginated)
   */
  getFeedPosts: async (limit = 20, offset = 0) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          users:user_id (
            id,
            name,
            username,
            avatar_url,
            is_verified
          )
        `)
        .eq('is_archived', false)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get user posts
   */
  getUserPosts: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Create a post
   */
  createPost: async (post) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .insert([post])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Delete a post
   */
  deletePost: async (postId) => {
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Like a post
   */
  likePost: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('likes')
        .insert([{ post_id: postId, user_id: userId }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unlike a post
   */
  unlikePost: async (postId, userId) => {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get comments for a post
   */
  getPostComments: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users:user_id (
            id,
            name,
            username,
            avatar_url,
            is_verified
          )
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Add a comment
   */
  addComment: async (comment) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([comment])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Follow a user
   */
  followUser: async (userId, followerId) => {
    try {
      const { data, error } = await supabase
        .from('followers')
        .insert([{ user_id: userId, follower_id: followerId }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unfollow a user
   */
  unfollowUser: async (userId, followerId) => {
    try {
      const { error } = await supabase
        .from('followers')
        .delete()
        .eq('user_id', userId)
        .eq('follower_id', followerId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get user's chats
   */
  getUserChats: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .contains('participants', [userId])
        .order('last_message_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get user conversations (using messages table to build conversation list)
   */
  getUserConversations: async (userId) => {
    try {
      // Get all messages where user is sender or receiver
      const { data: messages, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:sender_id (
            id,
            username,
            name,
            avatar_url
          ),
          receiver:receiver_id (
            id,
            username,
            name,
            avatar_url
          )
        `)
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      
      // Group messages by conversation (other user)
      const conversationsMap = new Map();
      
      messages?.forEach(message => {
        const otherUser = message.sender_id === userId ? message.receiver : message.sender;
        const otherUserId = message.sender_id === userId ? message.receiver_id : message.sender_id;
        
        if (!conversationsMap.has(otherUserId)) {
          conversationsMap.set(otherUserId, {
            id: otherUserId,
            user: otherUser,
            last_message: {
              text: message.text,
              timestamp: new Date(message.created_at),
              is_read: message.is_read,
            },
            unread_count: 0,
          });
        }
      });
      
      const conversations = Array.from(conversationsMap.values());
      return { data: conversations, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get messages between two users
   */
  getConversationMessages: async (userId1, userId2) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:sender_id (
            id,
            username,
            name,
            avatar_url
          )
        `)
        .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Send a message to another user
   */
  sendDirectMessage: async (senderId, receiverId, text, mediaUrl = null, mediaType = null) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          sender_id: senderId,
          receiver_id: receiverId,
          text: text,
          media_url: mediaUrl,
          media_type: mediaType,
          is_read: false,
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Search users
   */
  searchUsers: async (query, currentUserId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, username, name, avatar_url, bio, is_verified')
        .or(`username.ilike.%${query}%,name.ilike.%${query}%`)
        .neq('id', currentUserId) // Exclude current user
        .limit(20);
      
      if (error) throw error;

      // Check if current user is following each user
      if (currentUserId && data) {
        const { data: follows } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', currentUserId)
          .in('following_id', data.map(u => u.id));
        
        const followingIds = new Set(follows?.map(f => f.following_id) || []);
        
        return { 
          data: data.map(user => ({
            ...user,
            isFollowing: followingIds.has(user.id)
          })), 
          error: null 
        };
      }
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Follow a user
   */
  followUser: async (followerId, followingId) => {
    try {
      const { error } = await supabase
        .from('follows')
        .insert({ follower_id: followerId, following_id: followingId });
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Unfollow a user
   */
  unfollowUser: async (followerId, followingId) => {
    try {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', followerId)
        .eq('following_id', followingId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Check if user is following another user
   */
  isFollowing: async (followerId, followingId) => {
    try {
      const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return { data: !!data, error: null };
    } catch (error) {
      return { data: false, error };
    }
  },

  /**
   * Get users that current user is following
   */
  getFollowing: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('follows')
        .select(`
          following_id,
          users:following_id (
            id,
            username,
            name,
            avatar_url,
            bio,
            is_verified
          )
        `)
        .eq('follower_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data: data?.map(f => f.users) || [], error: null };
    } catch (error) {
      return { data: [], error };
    }
  },

  /**
   * Get messages for a chat
   */
  getChatMessages: async (chatId) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          users:sender_id (
            id,
            name,
            username,
            avatar_url
          )
        `)
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Send a message
   */
  sendMessage: async (message) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([message])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get user notifications
   */
  getNotifications: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select(`
          *,
          from_user:from_user_id (
            id,
            name,
            username,
            avatar_url
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Mark notification as read
   */
  markNotificationRead: async (notificationId) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Upload file to storage
   */
  uploadFile: async (bucket, path, file) => {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file);
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get public URL for a file
   */
  getPublicUrl: (bucket, path) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    
    return data?.publicUrl || null;
  },

  /**
   * Delete file from storage
   */
  deleteFile: async (bucket, path) => {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  // ==================== STORY FUNCTIONS ====================

  /**
   * Create a new story
   */
  createStory: async (storyData) => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .insert([storyData])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get stories from users that the current user follows
   */
  getFollowingStories: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          users:user_id (
            id,
            username,
            avatar_url,
            is_verified
          )
        `)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Group stories by user
      const groupedStories = {};
      data.forEach(story => {
        const userId = story.user_id;
        if (!groupedStories[userId]) {
          groupedStories[userId] = {
            user: story.users,
            stories: [],
            hasUnviewed: false,
          };
        }
        groupedStories[userId].stories.push(story);
      });

      return { data: Object.values(groupedStories), error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get stories by user ID
   */
  getUserStories: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          users:user_id (
            id,
            username,
            avatar_url,
            is_verified
          )
        `)
        .eq('user_id', userId)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Record a story view
   */
  viewStory: async (storyId, viewerId) => {
    try {
      const { data, error } = await supabase
        .from('story_views')
        .upsert([
          {
            story_id: storyId,
            viewer_id: viewerId,
          }
        ], { onConflict: 'story_id,viewer_id' })
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get story viewers (for own stories)
   */
  getStoryViewers: async (storyId) => {
    try {
      const { data, error } = await supabase
        .from('story_views')
        .select(`
          *,
          users:viewer_id (
            id,
            username,
            avatar_url
          )
        `)
        .eq('story_id', storyId)
        .order('viewed_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Like a story
   */
  likeStory: async (storyId, userId) => {
    try {
      const { data, error } = await supabase
        .from('story_likes')
        .insert([
          {
            story_id: storyId,
            user_id: userId,
          }
        ])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unlike a story
   */
  unlikeStory: async (storyId, userId) => {
    try {
      const { error } = await supabase
        .from('story_likes')
        .delete()
        .eq('story_id', storyId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Check if user has liked a story
   */
  isStoryLiked: async (storyId, userId) => {
    try {
      const { data, error } = await supabase
        .from('story_likes')
        .select('id')
        .eq('story_id', storyId)
        .eq('user_id', userId)
        .single();
      
      return { data: !!data, error: null };
    } catch (error) {
      return { data: false, error: null };
    }
  },

  /**
   * Reply to a story (sends as DM)
   */
  replyToStory: async (storyId, senderId, message) => {
    try {
      // Insert into story_replies
      const { data: replyData, error: replyError } = await supabase
        .from('story_replies')
        .insert([
          {
            story_id: storyId,
            sender_id: senderId,
            message,
          }
        ])
        .select()
        .single();
      
      if (replyError) throw replyError;

      // Get story owner
      const { data: storyData, error: storyError } = await supabase
        .from('stories')
        .select('user_id')
        .eq('id', storyId)
        .single();
      
      if (storyError) throw storyError;

      // Send as DM to story owner
      const { data: messageData, error: messageError } = await supabase
        .from('messages')
        .insert([
          {
            sender_id: senderId,
            receiver_id: storyData.user_id,
            text: message,
            reply_to_story: storyId,
          }
        ])
        .select()
        .single();
      
      if (messageError) throw messageError;

      return { data: { reply: replyData, message: messageData }, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Delete a story
   */
  deleteStory: async (storyId) => {
    try {
      const { error } = await supabase
        .from('stories')
        .delete()
        .eq('id', storyId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Delete expired stories (admin function)
   */
  deleteExpiredStories: async () => {
    try {
      const { error } = await supabase
        .rpc('delete_expired_stories');
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Like a post
   */
  likePost: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('likes')
        .insert([{ post_id: postId, user_id: userId }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unlike a post
   */
  unlikePost: async (postId, userId) => {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Check if a post is liked by user
   */
  isPostLiked: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return { data: !!data, error: null };
    } catch (error) {
      return { data: false, error };
    }
  },

  /**
   * Get a single post by ID
   */
  getPostById: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          user:users (
            id,
            username,
            avatar_url
          )
        `)
        .eq('id', postId)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get comments for a post
   */
  getComments: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          user:users (
            id,
            username,
            avatar_url
          )
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Add a comment to a post
   */
  addComment: async (postId, userId, text) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([{
          post_id: postId,
          user_id: userId,
          text: text,
        }])
        .select(`
          *,
          user:users (
            id,
            username,
            avatar_url
          )
        `)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Save a post
   */
  savePost: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('saved_posts')
        .insert([{ post_id: postId, user_id: userId }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unsave a post
   */
  unsavePost: async (postId, userId) => {
    try {
      const { error } = await supabase
        .from('saved_posts')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get saved posts
   */
  getSavedPosts: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('saved_posts')
        .select(`
          *,
          post:posts (
            *,
            user:users (
              id,
              username,
              name,
              avatar_url
            )
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Check if post is saved
   */
  isPostSaved: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('saved_posts')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return { data: !!data, error: null };
    } catch (error) {
      return { data: false, error };
    }
  },

  /**
   * Hide a post
   */
  hidePost: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('hidden_posts')
        .insert([{ post_id: postId, user_id: userId }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Unhide a post
   */
  unhidePost: async (postId, userId) => {
    try {
      const { error } = await supabase
        .from('hidden_posts')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Archive a post
   */
  archivePost: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .update({ 
          is_archived: true, 
          archived_at: new Date().toISOString() 
        })
        .eq('id', postId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Restore archived post
   */
  restorePost: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .update({ 
          is_archived: false, 
          archived_at: null 
        })
        .eq('id', postId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get archived posts
   */
  getArchivedPosts: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', true)
        .order('archived_at', { ascending: false });
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Delete a post permanently
   */
  deletePost: async (postId) => {
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);
      
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Share post to story
   */
  sharePostToStory: async (postId, userId, postData) => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .insert([{
          user_id: userId,
          media_url: postData.media_url,
          media_type: postData.type === 'reel' ? 'video' : 'image',
          shared_post_id: postId,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Initiate a call
   */
  initiateCall: async (callerId, receiverId, callType) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .insert([{
          caller_id: callerId,
          receiver_id: receiverId,
          call_type: callType,
          status: 'ringing',
          created_at: new Date().toISOString(),
        }])
        .select(`
          *,
          caller:caller_id (
            id,
            username,
            name,
            avatar_url
          ),
          receiver:receiver_id (
            id,
            username,
            name,
            avatar_url
          )
        `)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update call status
   */
  updateCallStatus: async (callId, status) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .update({ 
          status,
          updated_at: new Date().toISOString(),
          ...(status === 'accepted' && { started_at: new Date().toISOString() }),
          ...(status === 'ended' && { ended_at: new Date().toISOString() }),
        })
        .eq('id', callId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

/**
 * Storage helper functions
 */
export const storage = {
  /**
   * Upload file to Supabase storage
   * @param {string} fileUri - Local file URI
   * @param {string} fileName - File name with extension
   * @param {string} contentType - MIME type (e.g., 'image/jpeg', 'video/mp4')
   * @returns {Promise<{data: {publicUrl: string}, error: null} | {data: null, error: Error}>}
   */
  uploadFile: async (fileUri, fileName, contentType) => {
    try {
      // Fetch the file and convert to ArrayBuffer (React Native compatible)
      const response = await fetch(fileUri);
      const arrayBuffer = await response.arrayBuffer();

      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('posts') // bucket name
        .upload(fileName, arrayBuffer, {
          contentType: contentType,
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('posts')
        .getPublicUrl(fileName);

      return { data: { publicUrl }, error: null };
    } catch (error) {
      console.error('Upload error:', error);
      return { data: null, error };
    }
  },

  /**
   * Delete file from storage
   */
  deleteFile: async (fileName) => {
    try {
      const { error } = await supabase.storage
        .from('posts')
        .remove([fileName]);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  /**
   * Get public URL for a file
   */
  getPublicUrl: (fileName) => {
    const { data } = supabase.storage
      .from('posts')
      .getPublicUrl(fileName);
    
    return data?.publicUrl || null;
  },
};

/**
 * Realtime helpers
 */
export const realtime = {
  /**
   * Subscribe to table changes
   */
  subscribeToTable: (table, callback, filter = '*') => {
    const channel = supabase
      .channel(`${table}_changes`)
      .on(
        'postgres_changes',
        { event: filter, schema: 'public', table },
        callback
      )
      .subscribe();
    
    return channel;
  },

  /**
   * Subscribe to chat messages
   */
  subscribeToChatMessages: (chatId, callback) => {
    const channel = supabase
      .channel(`chat_${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`,
        },
        callback
      )
      .subscribe();
    
    return channel;
  },

  /**
   * Subscribe to direct messages between two users
   */
  subscribeToDirectMessages: (userId1, userId2, callback) => {
    const channel = supabase
      .channel(`dm_${userId1}_${userId2}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${userId1}`,
        },
        (payload) => {
          // Only callback if receiver matches
          if (payload.new.receiver_id === userId2) {
            callback(payload);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${userId2}`,
        },
        (payload) => {
          // Only callback if receiver matches
          if (payload.new.receiver_id === userId1) {
            callback(payload);
          }
        }
      )
      .subscribe();
    
    return channel;
  },

  /**
   * Unsubscribe from channel
   */
  unsubscribe: (channel) => {
    if (channel) {
      supabase.removeChannel(channel);
    }
  },

  /**
   * Subscribe to call updates
   */
  subscribeToCall: (callId, callback) => {
    const channel = supabase
      .channel(`call:${callId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'calls',
          filter: `id=eq.${callId}`,
        },
        callback
      )
      .subscribe();
    
    return channel;
  },

  /**
   * Subscribe to incoming calls for a user
   */
  subscribeToIncomingCalls: (userId, callback) => {
    const channel = supabase
      .channel(`incoming_calls:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'calls',
          filter: `receiver_id=eq.${userId}`,
        },
        callback
      )
      .subscribe();
    
    return channel;
  },
};

/**
 * Call management functions
 */
export const callManager = {
  /**
   * Initiate a call
   */
  initiateCall: async (callerId, receiverId, callType) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .insert([{
          caller_id: callerId,
          receiver_id: receiverId,
          call_type: callType,
          status: 'ringing',
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update call status
   */
  updateCallStatus: async (callId, status) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .update({ 
          status,
          updated_at: new Date().toISOString(),
          ...(status === 'accepted' && { started_at: new Date().toISOString() }),
          ...(status === 'ended' && { ended_at: new Date().toISOString() }),
        })
        .eq('id', callId)
        .select()
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get call by ID
   */
  getCall: async (callId) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .select(`
          *,
          caller:caller_id (
            id,
            username,
            name,
            avatar_url
          ),
          receiver:receiver_id (
            id,
            username,
            name,
            avatar_url
          )
        `)
        .eq('id', callId)
        .single();
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get call history for user
   */
  getCallHistory: async (userId, limit = 20) => {
    try {
      const { data, error } = await supabase
        .from('calls')
        .select(`
          *,
          caller:caller_id (
            id,
            username,
            name,
            avatar_url
          ),
          receiver:receiver_id (
            id,
            username,
            name,
            avatar_url
          )
        `)
        .or(`caller_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

export default supabase;

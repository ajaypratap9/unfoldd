// Supabase Client Configuration for Web
// Same configuration as React Native app

const SUPABASE_URL = 'https://njzgcolzukowzvvxnwus.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qemdjb2x6dWtvd3p2dnhud3VzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyNDQzNzEsImV4cCI6MjA3NjgyMDM3MX0.MD77fWAQO1XsBMvsDF6iGiM6vGI_rmySy9VJ18O5JsE';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storage: window.localStorage, // Use localStorage for web
  },
});

// Auth API
window.authAPI = {
  // Sign up with email and password
  signUp: async (email, password, metadata = {}) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('SignUp error:', error);
      return { data: null, error };
    }
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('SignIn error:', error);
      return { data: null, error };
    }
  },

  // Sign out
  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('SignOut error:', error);
      return { error };
    }
  },

  // Get current session
  getSession: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return { session, error: null };
    } catch (error) {
      console.error('GetSession error:', error);
      return { session: null, error };
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      return { user, error: null };
    } catch (error) {
      console.error('GetCurrentUser error:', error);
      return { user: null, error };
    }
  },

  // Listen to auth state changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Database API
window.dbAPI = {
  // Get user profile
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
      console.error('GetUserProfile error:', error);
      return { data: null, error };
    }
  },

  // Create user profile
  createUserProfile: async (profile) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .insert([profile])
        .select()
        .single();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('CreateUserProfile error:', error);
      return { data: null, error };
    }
  },

  // Update user profile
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
      console.error('UpdateUserProfile error:', error);
      return { data: null, error };
    }
  },

  // Get posts (feed)
  getPosts: async (limit = 20, offset = 0) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          users!posts_user_id_fkey (id, name, username, avatar_url, is_verified)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetPosts error:', error);
      return { data: null, error };
    }
  },

  // Get user posts
  getUserPosts: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetUserPosts error:', error);
      return { data: null, error };
    }
  },

  // Like a post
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
      console.error('LikePost error:', error);
      return { data: null, error };
    }
  },

  // Unlike a post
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
      console.error('UnlikePost error:', error);
      return { error };
    }
  },

  // Check if user liked post
  checkLiked: async (postId, userId) => {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .single();
      return { liked: !!data, error: null };
    } catch (error) {
      return { liked: false, error: null };
    }
  },

  // Get comments
  getComments: async (postId) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users!comments_user_id_fkey (id, name, username, avatar_url, is_verified)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetComments error:', error);
      return { data: null, error };
    }
  },

  // Add comment
  addComment: async (postId, userId, text) => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([{ post_id: postId, user_id: userId, text }])
        .select()
        .single();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('AddComment error:', error);
      return { data: null, error };
    }
  },

  // Get messages/chats
  getChats: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('chats')
        .select(`
          *,
          messages!chats_last_message_id_fkey (*)
        `)
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetChats error:', error);
      return { data: null, error };
    }
  },

  // Get messages for a chat
  getChatMessages: async (chatId) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetChatMessages error:', error);
      return { data: null, error };
    }
  },

  // Send message
  sendMessage: async (chatId, senderId, text) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{ chat_id: chatId, sender_id: senderId, text }])
        .select()
        .single();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('SendMessage error:', error);
      return { data: null, error };
    }
  },

  // Get stories
  getStories: async () => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          *,
          users!stories_user_id_fkey (id, name, username, avatar_url, is_verified)
        `)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetStories error:', error);
      return { data: null, error };
    }
  },

  // Get reels
  getReels: async (limit = 10, offset = 0) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          users!posts_user_id_fkey (id, name, username, avatar_url, is_verified)
        `)
        .eq('type', 'reel')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('GetReels error:', error);
      return { data: null, error };
    }
  },
};

console.log('✅ Supabase client initialized');

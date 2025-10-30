import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase, auth, database } from '../services/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Check for existing session on mount
    checkSession();

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        setSession(session);
        
        if (session?.user) {
          setUser(session.user);
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const { session, error } = await auth.getSession();
      
      if (error) throw error;
      
      if (session?.user) {
        setSession(session);
        setUser(session.user);
        await loadUserProfile(session.user.id);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserProfile = async (userId) => {
    try {
      const { data, error } = await database.getUserProfile(userId);
      
      if (error) throw error;
      
      if (data) {
        setProfile(data);
        await AsyncStorage.setItem('userProfile', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Load profile error:', error);
    }
  };

  const signUp = async (email, password, name, username) => {
    try {
      setLoading(true);
      
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await auth.signUp(
        email,
        password,
        { name, username }
      );

      // Handle errors
      if (authError) {
        if (authError.message?.includes('Database error')) {
          // This usually means email/username already exists
          throw new Error('Email or Username already exists! Please use different credentials.');
        }
        throw authError;
      }

      // Check if user was created despite error
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      const userToUse = authData?.user || currentUser;

      if (userToUse) {
        console.log('✅ User created:', userToUse.id);
        
        // Wait a moment
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Try to create or get profile
        try {
          const { data: newProfile, error: profileError } = await database.createUserProfile({
            id: userToUse.id,
            email,
            name,
            username,
            avatar_url: null,
            bio: '',
          });

          if (profileError) {
            console.log('Profile error, trying to fetch existing...');
            const { data: existingProfile } = await database.getUserProfile(userToUse.id);
            if (existingProfile) {
              setProfile(existingProfile);
            }
          } else {
            setProfile(newProfile);
          }
        } catch (profileErr) {
          console.log('Profile operation failed:', profileErr);
        }

        setUser(userToUse);
        return { success: true, data: { user: userToUse } };
      }
      
      throw new Error('User creation failed');
    } catch (error) {
      console.error('Sign up error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      
      const { data, error } = await auth.signIn(email, password);
      
      if (error) throw error;
      
      if (data.user) {
        setUser(data.user);
        await loadUserProfile(data.user.id);
        return { success: true, data };
      }
      
      return { success: false, error: 'Sign in failed' };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await auth.signInWithOAuth('google');
      
      if (error) throw error;
      
      return { success: true, data };
    } catch (error) {
      console.error('Google sign in error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      
      const { error } = await auth.signOut();
      
      if (error) throw error;
      
      setUser(null);
      setProfile(null);
      setSession(null);
      await AsyncStorage.removeItem('userProfile');
      
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    try {
      if (!user) throw new Error('No user logged in');
      
      const { data, error } = await database.updateUserProfile(user.id, updates);
      
      if (error) throw error;
      
      if (data) {
        setProfile(data);
        await AsyncStorage.setItem('userProfile', JSON.stringify(data));
      }
      
      return { success: true, data };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message };
    }
  };

  const resetPassword = async (email) => {
    try {
      const { data, error } = await auth.resetPassword(email);
      
      if (error) throw error;
      
      return { success: true, data };
    } catch (error) {
      console.error('Reset password error:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    profile,
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    updateProfile,
    resetPassword,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;

import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import AuthContext from '../context/AuthContext';
import { getAvatarUrl } from '../utils/avatar';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3;

const ExploreScreen = ({ navigation }) => {
  const { user: profile } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchMode, setSearchMode] = useState('posts'); // 'posts' or 'users'
  const [followingStates, setFollowingStates] = useState({});

  useEffect(() => {
    loadExplorePosts();
  }, []);

  useEffect(() => {
    if (searchQuery.length > 0) {
      handleSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, searchMode]);

  const handleSearch = async () => {
    if (searchMode === 'users') {
      try {
        const { data, error } = await database.searchUsers(searchQuery, profile?.id);
        if (error) throw error;
        setSearchResults(data || []);
        
        // Initialize following states
        const states = {};
        data?.forEach(user => {
          states[user.id] = user.isFollowing || false;
        });
        setFollowingStates(states);
      } catch (error) {
        console.error('Search users error:', error);
        setSearchResults([]);
      }
    } else {
      const filtered = posts.filter(post => 
        post.caption?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.users?.username?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
    }
  };

  const handleFollowToggle = async (userId) => {
    if (!profile) return;

    const isCurrentlyFollowing = followingStates[userId];
    
    // Optimistic update
    setFollowingStates(prev => ({
      ...prev,
      [userId]: !isCurrentlyFollowing
    }));

    try {
      if (isCurrentlyFollowing) {
        const { error } = await database.unfollowUser(profile.id, userId);
        if (error) throw error;
      } else {
        const { error } = await database.followUser(profile.id, userId);
        if (error) throw error;
      }
    } catch (error) {
      console.error('Follow toggle error:', error);
      // Revert on error
      setFollowingStates(prev => ({
        ...prev,
        [userId]: isCurrentlyFollowing
      }));
    }
  };

  const loadExplorePosts = async () => {
    try {
      const { data, error } = await database.getFeedPosts(100);
      
      if (error) throw error;
      
      if (data) {
        // Shuffle for explore effect
        const shuffled = data.sort(() => Math.random() - 0.5);
        setPosts(shuffled);
      }
    } catch (error) {
      console.error('Load explore error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderGridItem = ({ item, index }) => {
    const isVideoOrReel = item.type === 'video' || item.type === 'reel';
    const mediaUri = item.media_url || item.image_url;
    
    return (
      <TouchableOpacity
        style={styles.gridItem}
        onPress={() => {
          if (item.type === 'reel') {
            navigation.navigate('Reels', { initialPostId: item.id });
          } else {
            navigation.navigate('PostDetail', { postId: item.id });
          }
        }}
        activeOpacity={0.9}
      >
        {isVideoOrReel ? (
          <View style={styles.gridImage}>
            <Video
              source={{ uri: mediaUri }}
              style={styles.gridVideo}
              resizeMode="cover"
              shouldPlay={true}
              isLooping={true}
              isMuted={true}
              useNativeControls={false}
            />
            <View style={styles.videoOverlayIcon}>
              <Ionicons name="play-circle" size={32} color={COLORS.white} />
            </View>
          </View>
        ) : (
          <Image source={{ uri: mediaUri }} style={styles.gridImage} />
        )}
        {item.type === 'reel' && (
          <View style={styles.reelIndicator}>
            <Ionicons name="flash" size={16} color={COLORS.white} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderUserItem = ({ item }) => {
    const isFollowing = followingStates[item.id];
    
    return (
      <View style={styles.userItemContainer}>
        <TouchableOpacity
          style={styles.userItem}
          onPress={() => navigation.navigate('UserProfile', { userId: item.id })}
        >
          <Image source={{ uri: getAvatarUrl(item.avatar_url) }} style={styles.userAvatar} />
          <View style={styles.userInfo}>
            <View style={styles.usernameRow}>
              <Text style={styles.username}>{item.username}</Text>
              {item.is_verified && (
                <Ionicons name="checkmark-circle" size={16} color={COLORS.primary.violet} />
              )}
            </View>
            {item.name && <Text style={styles.userFullName}>{item.name}</Text>}
            {item.bio && <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text>}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.followButton, isFollowing && styles.followingButton]}
          onPress={() => handleFollowToggle(item.id)}
        >
          <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
            {isFollowing ? 'Following' : 'Follow'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <TouchableOpacity onPress={() => setSearchVisible(true)}>
          <Ionicons name="search" size={28} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Search Bar (when visible) */}
      {searchVisible && (
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={COLORS.gray[500]} />
            <TextInput
              style={styles.searchInput}
              placeholder={searchMode === 'users' ? 'Search users...' : 'Search posts...'}
              placeholderTextColor={COLORS.gray[500]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            <TouchableOpacity onPress={() => {
              setSearchVisible(false);
              setSearchQuery('');
              setSearchResults([]);
            }}>
              <Ionicons name="close" size={20} color={COLORS.gray[500]} />
            </TouchableOpacity>
          </View>
          
          {/* Search Mode Toggle */}
          <View style={styles.searchModeToggle}>
            <TouchableOpacity
              style={[styles.modeButton, searchMode === 'posts' && styles.modeButtonActive]}
              onPress={() => setSearchMode('posts')}
            >
              <Text style={[styles.modeButtonText, searchMode === 'posts' && styles.modeButtonTextActive]}>
                Posts
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeButton, searchMode === 'users' && styles.modeButtonActive]}
              onPress={() => setSearchMode('users')}
            >
              <Text style={[styles.modeButtonText, searchMode === 'users' && styles.modeButtonTextActive]}>
                Users
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Results */}
      {searchQuery && searchMode === 'users' ? (
        <FlatList
          key="users-list"
          data={searchResults}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.userList}
        />
      ) : (
        <FlatList
          key="posts-grid"
          data={searchQuery ? searchResults : posts}
          renderItem={renderGridItem}
          keyExtractor={(item) => item.id}
          numColumns={3}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.grid}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING['3xl'],
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  title: {
    fontSize: FONTS.sizes['2xl'],
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  grid: {
    paddingTop: 2,
  },
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    padding: 1,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.dark.card,
  },
  gridVideo: {
    width: '100%',
    height: '100%',
  },
  videoOverlayIcon: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  reelIndicator: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    padding: 4,
  },
  searchContainer: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.black,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    marginLeft: SPACING.sm,
  },
  searchModeToggle: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    backgroundColor: COLORS.gray[900],
    borderRadius: RADIUS.full,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
    borderRadius: RADIUS.full,
  },
  modeButtonActive: {
    backgroundColor: COLORS.primary.violet,
  },
  modeButtonText: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  modeButtonTextActive: {
    color: COLORS.white,
  },
  userList: {
    paddingHorizontal: SPACING.base,
  },
  userItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: SPACING.md,
  },
  userInfo: {
    flex: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  username: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  userFullName: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
  },
  userBio: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: COLORS.primary.violet,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    marginLeft: SPACING.sm,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.gray[700],
  },
  followButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  followingButtonText: {
    color: COLORS.gray[400],
  },
});

export default ExploreScreen;

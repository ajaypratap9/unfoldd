import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { PostCard } from '../components';
import { getAvatarUrl } from '../utils/avatar';

const { width } = Dimensions.get('window');

// Memoized story item component for better performance
const StoryItem = React.memo(({ storyGroup, navigation, isAddStory }) => {
  if (isAddStory) {
    return (
      <TouchableOpacity 
        style={styles.storyItem} 
        onPress={() => navigation.navigate('Camera', { forStory: true })}
      >
        <LinearGradient
          colors={COLORS.gradients.primary}
          style={styles.addStoryGradient}
        >
          <Ionicons name="add" size={24} color={COLORS.white} />
        </LinearGradient>
        <Text style={styles.storyUsername}>Your Story</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      key={storyGroup.user.id} 
      style={styles.storyItem}
      onPress={() => navigation.navigate('StoryViewer', {
        stories: storyGroup.stories,
        initialIndex: 0,
        userId: storyGroup.user.id,
      })}
    >
      <LinearGradient
        colors={COLORS.gradients.primary}
        style={styles.storyGradient}
      >
        <View style={styles.storyAvatarContainer}>
          <Image
            source={{ uri: getAvatarUrl(storyGroup.user.avatar_url) }}
            style={styles.storyAvatar}
          />
        </View>
      </LinearGradient>
      <Text style={styles.storyUsername} numberOfLines={1}>
        {storyGroup.user.username}
      </Text>
    </TouchableOpacity>
  );
});

const HomeScreen = ({ navigation }) => {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [visibleItems, setVisibleItems] = useState(new Set());
  const [isScreenFocused, setIsScreenFocused] = useState(true);

  const { profile } = useAuth();

  useEffect(() => {
    loadFeed();
    loadStories();
  }, []);

  // Pause all videos when screen loses focus
  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
        setVisibleItems(new Set()); // Clear all visible items to pause videos
      };
    }, [])
  );

  // Track which items are visible
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (isScreenFocused) {
      const visibleIds = new Set(viewableItems.map(item => item.item.id));
      setVisibleItems(visibleIds);
    }
  }, [isScreenFocused]);

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50, // Item is considered visible if 50% is on screen
  };

  const loadStories = async () => {
    try {
      if (!profile) return;
      
      const { data, error } = await database.getFollowingStories(profile.id);
      
      if (error) throw error;
      
      if (data) {
        setStories(data);
      }
    } catch (error) {
      console.error('Load stories error:', error);
    }
  };

  const loadFeed = async (isRefresh = false) => {
    if (!hasMore && !isRefresh) return;

    try {
      const currentPage = isRefresh ? 0 : page;
      const { data, error } = await database.getFeedPosts(20, currentPage * 20);

      if (error) throw error;

      if (data) {
        if (isRefresh) {
          setPosts(data);
          setPage(1);
        } else {
          setPosts([...posts, ...data]);
          setPage(currentPage + 1);
        }
        
        setHasMore(data.length === 20);
      }
    } catch (error) {
      console.error('Load feed error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setHasMore(true);
    loadFeed(true);
    loadStories();
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadFeed();
    }
  };

  const renderPost = useCallback(({ item }) => {
    // Transform data structure to match PostCard expectations
    const postData = {
      id: item.id,
      user_id: item.user_id,
      type: item.type, // Add type field for reel detection
      user: {
        id: item.users?.id,
        username: item.users?.username,
        avatar_url: item.users?.avatar_url,
      },
      media_url: item.media_url, // Use media_url for both images and videos
      image_url: item.media_url, // Keep for backward compatibility
      caption: item.caption,
      location: item.location,
      likes_count: item.like_count || 0,
      comments_count: item.comment_count || 0,
      created_at: item.created_at,
    };

    return (
      <PostCard
        post={postData}
        currentUserId={profile?.id}
        isVisible={isScreenFocused && visibleItems.has(item.id)}
        onNavigateToProfile={(userId) => navigation.navigate('UserProfile', { userId })}
        onNavigateToPost={(postId, isReel) => {
          if (isReel) {
            navigation.navigate('Reels', { initialPostId: postId });
          } else {
            navigation.navigate('PostDetail', { postId });
          }
        }}
      />
    );
  }, [profile?.id, navigation, visibleItems, isScreenFocused]);

  const renderStoriesBar = useMemo(() => (
    <View style={styles.storiesContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesContent}
      >
        {/* Add Your Story */}
        <StoryItem isAddStory navigation={navigation} />

        {/* Real Stories from Following */}
        {stories.map((storyGroup, index) => (
          <StoryItem
            key={storyGroup.user.id || index}
            storyGroup={storyGroup}
            navigation={navigation}
          />
        ))}
      </ScrollView>
    </View>
  ), [stories, navigation]);

  const renderHeader = () => (
    <View style={styles.header}>
      <LinearGradient
        colors={COLORS.gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.logoGradient}
      >
        <Text style={styles.logo}>Unfoldd</Text>
      </LinearGradient>
      <View style={styles.headerActions}>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigation.navigate('Camera')}
        >
          <Ionicons name="add-circle-outline" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Ionicons name="heart-outline" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.navigate('Chat')}
        >
          <Ionicons name="chatbubble-outline" size={28} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!loading || posts.length === 0) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={COLORS.primary.violet} />
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="images-outline" size={64} color={COLORS.gray[600]} />
      <Text style={styles.emptyText}>No posts yet</Text>
      <Text style={styles.emptySubtext}>Start following people to see their posts</Text>
    </View>
  );

  if (loading && posts.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.violet} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderStoriesBar}
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary.violet}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        updateCellsBatchingPeriod={50}
        windowSize={10}
        initialNumToRender={5}
        getItemLayout={(data, index) => (
          { length: width + 200, offset: (width + 200) * index, index }
        )}
      />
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
    paddingVertical: SPACING.md,
    paddingTop: SPACING['3xl'],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  logoGradient: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  logo: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.extrabold,
    color: COLORS.white,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: SPACING.base,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storiesContainer: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.black,
  },
  storiesContent: {
    paddingHorizontal: SPACING.sm,
  },
  storyItem: {
    alignItems: 'center',
    marginRight: SPACING.sm,
    width: 70,
  },
  addStoryGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  storyGradient: {
    padding: 3,
    borderRadius: 32,
    marginBottom: SPACING.xs,
  },
  storyAvatarContainer: {
    backgroundColor: COLORS.black,
    borderRadius: 29,
    padding: 2,
  },
  storyAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  storyUsername: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.white,
    textAlign: 'center',
  },
  postContainer: {
    marginBottom: SPACING.lg,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
  },
  userText: {
    justifyContent: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    marginRight: SPACING.xs,
  },
  location: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[400],
  },
  media: {
    width: width,
    height: width,
    backgroundColor: COLORS.dark.card,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },
  leftActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginRight: SPACING.base,
  },
  likes: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.xs,
  },
  captionContainer: {
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.xs,
  },
  caption: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.white,
    lineHeight: 18,
  },
  captionUsername: {
    fontWeight: FONTS.weights.semibold,
  },
  viewComments: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray[400],
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.xs,
  },
  time: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray[500],
    paddingHorizontal: SPACING.base,
  },
  footer: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING['5xl'],
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    marginTop: SPACING.base,
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray[500],
    marginTop: SPACING.xs,
  },
});

export default HomeScreen;

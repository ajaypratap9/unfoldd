import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3;

const UserProfileScreen = ({ navigation, route }) => {
  const { profile: currentUserProfile } = useAuth();
  const { userId } = route.params;
  
  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('grid');
  const [loading, setLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      loadUserProfile();
      loadUserPosts();
      checkFollowStatus();
    }
  }, [userId]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await database.getUserProfile(userId);
      
      if (error) throw error;
      
      if (data) {
        setProfileData(data);
      }
    } catch (error) {
      console.error('Load profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserPosts = async () => {
    if (!userId) return;
    
    try {
      const { data, error } = await database.getUserPosts(userId);
      
      if (error) throw error;
      
      if (data) {
        setPosts(data);
      }
    } catch (error) {
      console.error('Load posts error:', error);
    }
  };

  const checkFollowStatus = async () => {
    if (!userId || !currentUserProfile) return;
    
    try {
      const { data } = await database.isFollowing(currentUserProfile.id, userId);
      setIsFollowing(data);
    } catch (error) {
      console.error('Check follow status error:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUserProfile || !userId) return;
    
    setFollowLoading(true);
    try {
      if (isFollowing) {
        const { error } = await database.unfollowUser(currentUserProfile.id, userId);
        if (error) throw error;
        setIsFollowing(false);
        setProfileData(prev => ({
          ...prev,
          follower_count: Math.max((prev?.follower_count || 0) - 1, 0)
        }));
      } else {
        const { error } = await database.followUser(currentUserProfile.id, userId);
        if (error) throw error;
        setIsFollowing(true);
        setProfileData(prev => ({
          ...prev,
          follower_count: (prev?.follower_count || 0) + 1
        }));
      }
    } catch (error) {
      console.error('Follow toggle error:', error);
      Alert.alert('Error', 'Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = () => {
    if (!profileData) return;
    navigation.navigate('Conversation', { 
      otherUser: profileData 
    });
  };

  const handleBlock = () => {
    Alert.alert(
      'Block User',
      `Are you sure you want to block @${profileData?.username}? They won't be able to find your profile or posts.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            Alert.alert('Blocked', `You have blocked @${profileData?.username}`);
          },
        },
      ]
    );
  };

  const renderGridItem = ({ item }) => (
    <TouchableOpacity style={styles.gridItem}>
      <Image source={{ uri: item.media_url }} style={styles.gridImage} />
      {item.type === 'video' && (
        <View style={styles.videoIndicator}>
          <Ionicons name="play" size={16} color={COLORS.white} />
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading && !profileData) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary.violet} />
      </View>
    );
  }

  if (!profileData) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Profile not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.username}>@{profileData.username}</Text>
        <TouchableOpacity onPress={handleBlock}>
          <Ionicons name="ban" size={28} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={COLORS.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarGradient}
            >
              <Image
                source={{
                  uri: getAvatarUrl(profileData.avatar_url),
                }}
                style={styles.avatar}
              />
            </LinearGradient>
          </View>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{profileData.post_count || 0}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profileData.follower_count?.toLocaleString() || 0}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profileData.following_count?.toLocaleString() || 0}
              </Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* Name & Bio */}
        <View style={styles.bioContainer}>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{profileData.name}</Text>
            {profileData.is_verified && (
              <Ionicons name="checkmark-circle" size={18} color={COLORS.primary.cyan} />
            )}
          </View>
          {profileData.bio && <Text style={styles.bio}>{profileData.bio}</Text>}
          {profileData.website && (
            <Text style={styles.website}>{profileData.website}</Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={handleFollowToggle}
            disabled={followLoading}
          >
            {followLoading ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.messageButton}
            onPress={handleMessage}
          >
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'grid' && styles.tabActive]}
            onPress={() => setActiveTab('grid')}
          >
            <Ionicons
              name="grid"
              size={24}
              color={activeTab === 'grid' ? COLORS.white : COLORS.gray[500]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'list' && styles.tabActive]}
            onPress={() => setActiveTab('list')}
          >
            <Ionicons
              name="list"
              size={24}
              color={activeTab === 'list' ? COLORS.white : COLORS.gray[500]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'tagged' && styles.tabActive]}
            onPress={() => setActiveTab('tagged')}
          >
            <Ionicons
              name="person"
              size={24}
              color={activeTab === 'tagged' ? COLORS.white : COLORS.gray[500]}
            />
          </TouchableOpacity>
        </View>

        {/* Posts Grid */}
        {posts.length > 0 ? (
          <FlatList
            data={posts}
            renderItem={renderGridItem}
            keyExtractor={(item) => item.id}
            numColumns={3}
            scrollEnabled={false}
            contentContainerStyle={styles.grid}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="camera-outline" size={64} color={COLORS.gray[600]} />
            <Text style={styles.emptyText}>No posts yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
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
  username: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  profileInfo: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.lg,
  },
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: SPACING.base,
  },
  avatarGradient: {
    padding: 3,
    borderRadius: 50,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: COLORS.black,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.base,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray[400],
    marginTop: SPACING.xs,
  },
  bioContainer: {
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    marginRight: SPACING.xs,
  },
  bio: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray[300],
    lineHeight: 20,
  },
  website: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary.cyan,
    marginTop: SPACING.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.lg,
  },
  followButton: {
    flex: 1,
    backgroundColor: COLORS.primary.violet,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    minHeight: 44,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.gray[700],
  },
  followButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  followingButtonText: {
    color: COLORS.gray[400],
  },
  messageButton: {
    flex: 1,
    backgroundColor: COLORS.gray[800],
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  messageButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.white,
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
  videoIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['5xl'],
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.gray[500],
    marginTop: SPACING.base,
  },
  errorText: {
    fontSize: FONTS.sizes.lg,
    color: COLORS.white,
  },
});

export default UserProfileScreen;

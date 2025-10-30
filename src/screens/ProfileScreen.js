import React, { useState, useEffect, useRef } from 'react';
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
import { Video } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width / 3;

const ProfileScreen = ({ navigation }) => {
  const { profile, signOut } = useAuth();
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('grid');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      loadUserPosts();
    }
  }, [profile]);

  const loadUserPosts = async () => {
    if (!profile) return;
    
    try {
      setLoading(true);
      const { data, error } = await database.getUserPosts(profile.id);
      
      if (error) throw error;
      
      if (data) {
        setPosts(data);
      }
    } catch (error) {
      console.error('Load posts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const renderGridItem = ({ item }) => {
    const isVideoOrReel = item.type === 'video' || item.type === 'reel';
    const mediaUri = item.media_url || item.image_url;
    
    return (
      <TouchableOpacity 
        style={styles.gridItem}
        onPress={() => {
          if (item.type === 'reel') {
            navigation.navigate('Reels', { initialPostId: item.id });
          } else {
            navigation.navigate('MyPostDetail', { postId: item.id });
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
            <Ionicons name="flash" size={14} color={COLORS.white} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.username}>@{profile.username}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="menu" size={28} color={COLORS.white} />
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
                  uri: getAvatarUrl(profile.avatar_url),
                }}
                style={styles.avatar}
              />
            </LinearGradient>
          </View>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{profile.post_count || 0}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.follower_count?.toLocaleString() || 0}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.following_count?.toLocaleString() || 0}
              </Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* Name & Bio */}
        <View style={styles.bioContainer}>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{profile.name}</Text>
            {profile.is_verified && (
              <Ionicons name="checkmark-circle" size={18} color={COLORS.primary.cyan} />
            )}
          </View>
          {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}
          {profile.website && (
            <Text style={styles.website}>{profile.website}</Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <LinearGradient
              colors={COLORS.gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.editButtonGradient}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={() => Alert.alert('Share Profile', `Share @${profile?.username || 'user'}'s profile`, [
              { text: 'Copy Link', onPress: () => Alert.alert('Link Copied!', 'Profile link copied to clipboard') },
              { text: 'Share via...', onPress: () => Alert.alert('Share', 'Share functionality coming soon') },
              { text: 'Cancel', style: 'cancel' }
            ])}
          >
            <Ionicons name="share-social" size={20} color={COLORS.white} />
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
            style={[styles.tab, activeTab === 'reels' && styles.tabActive]}
            onPress={() => setActiveTab('reels')}
          >
            <Ionicons
              name="play-circle"
              size={24}
              color={activeTab === 'reels' ? COLORS.white : COLORS.gray[500]}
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
        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            {activeTab === 'grid' && (
              <>
                {posts.filter(p => p.type === 'photo').length > 0 ? (
                  <FlatList
                    data={posts.filter(p => p.type === 'photo')}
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
              </>
            )}
            {activeTab === 'reels' && (
              <>
                {posts.filter(p => p.type === 'reel').length > 0 ? (
                  <FlatList
                    data={posts.filter(p => p.type === 'reel')}
                    renderItem={renderGridItem}
                    keyExtractor={(item) => item.id}
                    numColumns={3}
                    scrollEnabled={false}
                    contentContainerStyle={styles.grid}
                  />
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="play-circle-outline" size={64} color={COLORS.gray[600]} />
                    <Text style={styles.emptyText}>No reels yet</Text>
                  </View>
                )}
              </>
            )}
            {activeTab === 'tagged' && (
              <View style={styles.emptyContainer}>
                <Ionicons name="person-outline" size={64} color={COLORS.gray[600]} />
                <Text style={styles.emptyText}>No tagged posts</Text>
              </View>
            )}
          </>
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
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  profileInfo: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.lg,
  },
  avatarContainer: {
    alignItems: 'center',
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
    color: COLORS.white,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  website: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary.cyan,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.lg,
  },
  editButton: {
    flex: 1,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  editButtonGradient: {
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
  },
  shareButton: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.dark.card,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProfileScreen;

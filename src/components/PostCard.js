import React, { useState, useEffect, memo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database } from '../services/supabase';
import { PostActionsModal, SharePostModal } from './PostActionsModal';
import { getAvatarUrl } from '../utils/avatar';

const { width } = Dimensions.get('window');

// Global mute state
let globalMuteState = true;
const muteListeners = new Set();

export const setGlobalMute = (isMuted) => {
  globalMuteState = isMuted;
  muteListeners.forEach(listener => listener(isMuted));
};

export const getGlobalMute = () => globalMuteState;

const PostCard = memo(({ post, currentUserId, onNavigateToProfile, onNavigateToPost, isVisible = true }) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(post?.likes_count || 0);
  const [showActions, setShowActions] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [isMuted, setIsMuted] = useState(globalMuteState);
  const videoRef = useRef(null);

  const isReel = post?.type === 'reel';
  const mediaUrl = post?.media_url || post?.image_url;

  useEffect(() => {
    // Subscribe to global mute changes
    const listener = (newMuteState) => {
      setIsMuted(newMuteState);
    };
    muteListeners.add(listener);
    
    return () => {
      muteListeners.delete(listener);
      // Stop video when component unmounts
      if (videoRef.current && isReel) {
        videoRef.current.stopAsync().catch(() => {});
      }
    };
  }, [isReel]);

  // Control video playback based on visibility
  useEffect(() => {
    if (videoRef.current && isReel) {
      if (isVisible) {
        videoRef.current.playAsync().catch(() => {});
      } else {
        videoRef.current.pauseAsync().catch(() => {});
      }
    }
  }, [isVisible, isReel]);

  useEffect(() => {
    checkPostStatus();
  }, [post?.id]);

  const checkPostStatus = async () => {
    if (!post?.id || !currentUserId) return;
    
    try {
      // Check if post is liked
      const { data: likeData } = await database.isPostLiked(post.id, currentUserId);
      setLiked(likeData);

      // Check if post is saved
      const { data: savedData } = await database.isPostSaved(post.id, currentUserId);
      setSaved(savedData);
    } catch (error) {
      console.error('Error checking post status:', error);
    }
  };

  const handleLike = async () => {
    try {
      if (liked) {
        setLiked(false);
        setLikeCount(prev => prev - 1);
        await database.unlikePost(post.id, currentUserId);
      } else {
        setLiked(true);
        setLikeCount(prev => prev + 1);
        await database.likePost(post.id, currentUserId);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      // Revert on error
      setLiked(!liked);
      setLikeCount(prev => liked ? prev + 1 : prev - 1);
    }
  };

  const handleSave = async () => {
    try {
      if (saved) {
        setSaved(false);
        await database.unsavePost(post.id, currentUserId);
      } else {
        setSaved(true);
        await database.savePost(post.id, currentUserId);
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      // Revert on error
      setSaved(!saved);
    }
  };

  const handlePostAction = (action) => {
    if (action === 'deleted' || action === 'archived' || action === 'hidden') {
      // Handle post removal from feed
      // You can call a parent callback here
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.userInfo}
          onPress={() => onNavigateToProfile?.(post.user_id)}
        >
          <Image
            source={{ uri: getAvatarUrl(post.user?.avatar_url) }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.username}>{post.user?.username || 'Anonymous'}</Text>
            {post.location && (
              <Text style={styles.location}>{post.location}</Text>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moreButton}
          onPress={() => setShowActions(true)}
        >
          <Ionicons name="ellipsis-horizontal" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Media - Image or Video */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          if (isReel) {
            onNavigateToPost?.(post.id, true); // Pass isReel flag
          } else {
            onNavigateToPost?.(post.id);
          }
        }}
      >
        {isReel ? (
          <View style={styles.postImage}>
            <Video
              ref={videoRef}
              source={{ uri: mediaUrl }}
              style={styles.video}
              resizeMode="cover"
              shouldPlay={isVisible}
              isLooping={true}
              isMuted={isMuted}
              useNativeControls={false}
            />
          </View>
        ) : (
          <Image
            source={{ uri: mediaUrl }}
            style={styles.postImage}
            resizeMode="cover"
          />
        )}
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleLike}
        >
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={28}
            color={liked ? COLORS.error : COLORS.white}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onNavigateToPost?.(post.id)}
        >
          <Ionicons name="chatbubble-outline" size={26} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowShare(true)}
        >
          <Ionicons name="paper-plane-outline" size={26} color={COLORS.white} />
        </TouchableOpacity>

        {/* Mute/Unmute Button for Reels */}
        {isReel && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              const newMuteState = !isMuted;
              setGlobalMute(newMuteState);
            }}
          >
            <Ionicons
              name={isMuted ? 'volume-mute' : 'volume-high'}
              size={26}
              color={COLORS.white}
            />
          </TouchableOpacity>
        )}

        <View style={{ flex: 1 }} />

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleSave}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={26}
            color={saved ? COLORS.white : COLORS.white}
          />
        </TouchableOpacity>
      </View>

      {/* Like Count */}
      {likeCount > 0 && (
        <Text style={styles.likes}>{likeCount.toLocaleString()} likes</Text>
      )}

      {/* Caption */}
      {post.caption && (
        <View style={styles.captionContainer}>
          <Text style={styles.caption}>
            <Text style={styles.username}>{post.user?.username || 'Anonymous'} </Text>
            {post.caption}
          </Text>
        </View>
      )}

      {/* Comments Preview */}
      {post.comments_count > 0 && (
        <TouchableOpacity onPress={() => onNavigateToPost?.(post.id)}>
          <Text style={styles.viewComments}>
            View all {post.comments_count} comments
          </Text>
        </TouchableOpacity>
      )}

      {/* Time */}
      <Text style={styles.time}>{formatTime(post.created_at)}</Text>

      {/* Modals */}
      <PostActionsModal
        visible={showActions}
        onClose={() => setShowActions(false)}
        post={post}
        currentUserId={currentUserId}
        onAction={handlePostAction}
      />

      <SharePostModal
        visible={showShare}
        onClose={() => setShowShare(false)}
        post={post}
        currentUserId={currentUserId}
      />
    </View>
  );
});

const formatTime = (timestamp) => {
  const now = new Date();
  const postDate = new Date(timestamp);
  const diffInSeconds = Math.floor((now - postDate) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)}w ago`;
  
  return postDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    backgroundColor: COLORS.black,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: COLORS.gray[800],
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  location: {
    fontSize: 12,
    color: COLORS.gray[400],
    marginTop: 2,
  },
  moreButton: {
    padding: 4,
  },
  postImage: {
    width: width,
    height: width,
    backgroundColor: COLORS.gray[900],
  },
  video: {
    width: '100%',
    height: '100%',
  },
  muteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  likes: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  captionContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  caption: {
    fontSize: 14,
    color: COLORS.white,
    lineHeight: 18,
  },
  viewComments: {
    fontSize: 14,
    color: COLORS.gray[400],
    paddingHorizontal: 16,
    marginTop: 8,
  },
  time: {
    fontSize: 12,
    color: COLORS.gray[500],
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
  },
});

export default PostCard;

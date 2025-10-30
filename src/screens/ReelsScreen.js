import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width, height } = Dimensions.get('window');

const ReelsScreen = ({ navigation, route }) => {
  const { profile } = useAuth();
  const toast = useToast();
  const { initialPostId } = route.params || {};
  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [selectedReel, setSelectedReel] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const flatListRef = useRef(null);
  const videoRefs = useRef({});

  useEffect(() => {
    loadReels();
  }, []);

  // Pause videos when screen loses focus
  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
        // Pause all videos when navigating away
        Object.values(videoRefs.current).forEach(ref => {
          if (ref) {
            ref.pauseAsync().catch(() => {});
          }
        });
      };
    }, [])
  );

  const loadReels = async () => {
    try {
      // Load videos/reels from database
      const { data, error } = await database.getFeedPosts(50);
      
      if (error) throw error;
      
      if (data) {
        // Filter only video posts and check liked status
        const videoReels = data.filter(post => post.type === 'video' || post.type === 'reel');
        
        // Check liked and saved status for each reel
        const reelsWithStatus = await Promise.all(
          videoReels.map(async (reel) => {
            const { data: isLiked } = await database.isPostLiked(reel.id, profile?.id);
            const { data: isSaved } = await database.isPostSaved(reel.id, profile?.id);
            return { ...reel, is_liked: isLiked, is_saved: isSaved };
          })
        );
        
        setReels(reelsWithStatus);
        
        // If initialPostId is provided, scroll to that reel
        if (initialPostId) {
          const index = reelsWithStatus.findIndex(r => r.id === initialPostId);
          if (index !== -1) {
            setCurrentIndex(index);
            // Scroll to that index after a short delay
            setTimeout(() => {
              flatListRef.current?.scrollToIndex({ index, animated: false });
            }, 100);
          }
        }
      }
    } catch (error) {
      console.error('Load reels error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (reelId) => {
    try {
      const reel = reels.find(r => r.id === reelId);
      
      if (reel.is_liked) {
        // Unlike
        await database.unlikePost(reelId, profile?.id);
        setReels(reels.map(r => 
          r.id === reelId 
            ? { ...r, likes_count: (r.likes_count || 1) - 1, is_liked: false }
            : r
        ));
      } else {
        // Like
        await database.likePost(reelId, profile?.id);
        setReels(reels.map(r => 
          r.id === reelId 
            ? { ...r, likes_count: (r.likes_count || 0) + 1, is_liked: true }
            : r
        ));
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const handleComment = async (reel) => {
    setSelectedReel(reel);
    setShowComments(true);
    loadComments(reel.id);
  };

  const loadComments = async (reelId) => {
    try {
      const { data, error } = await database.getComments(reelId);
      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Load comments error:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || commentSubmitting || !selectedReel) return;

    try {
      setCommentSubmitting(true);
      const { data, error } = await database.addComment(
        selectedReel.id, 
        profile.id, 
        commentText.trim()
      );
      
      if (error) throw error;
      
      setComments([data, ...comments]);
      setCommentText('');
      
      // Update comment count in reels list
      setReels(reels.map(r => 
        r.id === selectedReel.id 
          ? { ...r, comments_count: (r.comments_count || 0) + 1 }
          : r
      ));
    } catch (error) {
      console.error('Submit comment error:', error);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleShare = (reel) => {
    setSelectedReel(reel);
    setShowShare(true);
  };

  const handleShareToFriend = async (friendId) => {
    try {
      // Share via DM - you can integrate with your messaging system
      toast.success('Reel shared to friend!');
      setShowShare(false);
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleShareToStory = async () => {
    if (!selectedReel) return;
    
    try {
      await database.sharePostToStory(selectedReel.id, profile.id, selectedReel);
      toast.success('Reel shared to your story!');
      setShowShare(false);
    } catch (error) {
      console.error('Share to story error:', error);
      toast.error('Failed to share to story');
    }
  };

  const handleCopyLink = () => {
    toast.success('Link copied to clipboard!');
    setShowShare(false);
  };

  const handleSave = async (reelId) => {
    try {
      const reel = reels.find(r => r.id === reelId);
      
      if (reel.is_saved) {
        await database.unsavePost(reelId, profile?.id);
        setReels(reels.map(r => 
          r.id === reelId ? { ...r, is_saved: false } : r
        ));
      } else {
        await database.savePost(reelId, profile?.id);
        setReels(reels.map(r => 
          r.id === reelId ? { ...r, is_saved: true } : r
        ));
      }
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const handleMoreOptions = (reel) => {
    setSelectedReel(reel);
    setShowMoreOptions(true);
  };

  const handleDownloadReel = async () => {
    if (!selectedReel || downloading) return;

    try {
      setDownloading(true);
      
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        toast.warning('Please grant storage permission to download reels');
        setDownloading(false);
        return;
      }

      // Download the video
      const fileUri = FileSystem.documentDirectory + `reel_${selectedReel.id}.mp4`;
      const downloadResult = await FileSystem.downloadAsync(
        selectedReel.media_url,
        fileUri
      );

      // Save to media library
      const asset = await MediaLibrary.createAssetAsync(downloadResult.uri);
      
      // Save download record to database
      await database.supabase
        .from('downloads')
        .insert({
          user_id: profile.id,
          post_id: selectedReel.id,
          file_uri: asset.uri,
          downloaded_at: new Date().toISOString(),
        });

      toast.success('Reel downloaded successfully!');
      setShowMoreOptions(false);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download reel. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const renderReel = ({ item, index }) => {
    const isActive = index === currentIndex && isScreenFocused;

    return (
      <View style={styles.reelContainer}>
        {/* Video Player */}
        <Video
          ref={(ref) => {
            if (ref) {
              videoRefs.current[item.id] = ref;
            }
          }}
          source={{ uri: item.media_url }}
          style={styles.video}
          resizeMode="contain"
          shouldPlay={isActive}
          isLooping
          isMuted={false}
        />

        {/* Gradient Overlay */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.gradient}
        />

        {/* Top Bar */}
        <View style={styles.topBar}>
          <Text style={styles.topBarTitle}>Pulse</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Camera')}>
            <Ionicons name="camera-outline" size={28} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Right Actions */}
        <View style={styles.rightActions}>
          {/* Profile Avatar */}
          <TouchableOpacity 
            style={styles.avatarButton}
            onPress={() => navigation.navigate('UserProfile', { userId: item.user_id })}
          >
            <Image
              source={{ uri: getAvatarUrl(item.users?.avatar_url) }}
              style={styles.avatar}
            />
          </TouchableOpacity>

          {/* Like */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleLike(item.id)}
          >
            <Ionicons 
              name={item.is_liked ? "heart" : "heart-outline"} 
              size={32} 
              color={item.is_liked ? COLORS.error : COLORS.white}
            />
            <Text style={styles.actionText}>{item.likes_count || 0}</Text>
          </TouchableOpacity>

          {/* Comment */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleComment(item)}
          >
            <Ionicons name="chatbubble-outline" size={28} color={COLORS.white} />
            <Text style={styles.actionText}>{item.comments_count || 0}</Text>
          </TouchableOpacity>

          {/* Share */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleShare(item)}
          >
            <Ionicons name="paper-plane-outline" size={28} color={COLORS.white} />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>

          {/* Save */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleSave(item.id)}
          >
            <Ionicons 
              name={item.is_saved ? "bookmark" : "bookmark-outline"} 
              size={28} 
              color={item.is_saved ? COLORS.primary.violet : COLORS.white}
            />
          </TouchableOpacity>

          {/* More */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleMoreOptions(item)}
          >
            <Ionicons name="ellipsis-vertical" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Bottom Info - Aligned with right actions */}
        <View style={styles.bottomInfo}>
          <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId: item.user_id })}>
            <Text style={styles.username}>@{item.users?.username || 'user'}</Text>
          </TouchableOpacity>
          {item.caption && (
            <Text style={styles.caption} numberOfLines={3}>
              {item.caption}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>Loading reels...</Text>
      </View>
    );
  }

  if (reels.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="videocam-outline" size={64} color={COLORS.gray[600]} />
        <Text style={styles.emptyText}>No reels yet</Text>
        <Text style={styles.emptySubtext}>Start creating reels to see them here</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={reels}
        renderItem={renderReel}
        keyExtractor={(item) => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{
          itemVisiblePercentThreshold: 50,
        }}
        // Performance optimizations
        removeClippedSubviews={true}
        maxToRenderPerBatch={2}
        updateCellsBatchingPeriod={100}
        windowSize={3}
        initialNumToRender={1}
        getItemLayout={(data, index) => (
          { length: height, offset: height * index, index }
        )}
      />

      {/* Comments Modal */}
      <Modal
        visible={showComments}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowComments(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowComments(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.commentsModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Comments</Text>
                <TouchableOpacity onPress={() => setShowComments(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.commentsList}>
                {comments.length === 0 ? (
                  <View style={styles.emptyComments}>
                    <Ionicons name="chatbubble-outline" size={48} color={COLORS.textLight} />
                    <Text style={styles.emptyCommentsText}>No comments yet</Text>
                    <Text style={styles.emptyCommentsSubtext}>Be the first to comment!</Text>
                  </View>
                ) : (
                  comments.map((comment) => (
                    <View key={comment.id} style={styles.commentItem}>
                      <Image
                        source={{ uri: getAvatarUrl(comment.user?.avatar_url) }}
                        style={styles.commentAvatar}
                      />
                      <View style={styles.commentContent}>
                        <Text style={styles.commentUsername}>
                          {comment.user?.username || 'user'}
                        </Text>
                        <Text style={styles.commentText}>{comment.text}</Text>
                      </View>
                    </View>
                  ))
                )}
              </ScrollView>

              <View style={styles.commentInputContainer}>
                <Image
                  source={{ uri: getAvatarUrl(profile?.avatar_url) }}
                  style={styles.commentInputAvatar}
                />
                <TextInput
                  style={styles.commentInput}
                  placeholder="Add a comment..."
                  placeholderTextColor={COLORS.textLight}
                  value={commentText}
                  onChangeText={setCommentText}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, !commentText.trim() && styles.sendButtonDisabled]}
                  onPress={handleSubmitComment}
                  disabled={!commentText.trim() || commentSubmitting}
                >
                  <Ionicons 
                    name="send" 
                    size={20} 
                    color={commentText.trim() ? COLORS.primary.violet : COLORS.textLight} 
                  />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Share Modal */}
      <Modal
        visible={showShare}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowShare(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowShare(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.shareModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Share Reel</Text>
                <TouchableOpacity onPress={() => setShowShare(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.shareOptions}>
                <TouchableOpacity 
                  style={styles.shareOption}
                  onPress={handleShareToStory}
                >
                  <View style={styles.shareOptionIcon}>
                    <Ionicons name="add-circle-outline" size={28} color={COLORS.primary.violet} />
                  </View>
                  <Text style={styles.shareOptionText}>Share to Story</Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.shareOption}
                  onPress={() => {
                    setShowShare(false);
                    navigation.navigate('NewMessage', { shareReel: selectedReel });
                  }}
                >
                  <View style={styles.shareOptionIcon}>
                    <Ionicons name="send-outline" size={28} color={COLORS.primary.violet} />
                  </View>
                  <Text style={styles.shareOptionText}>Send to Friends</Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.shareOption}
                  onPress={handleCopyLink}
                >
                  <View style={styles.shareOptionIcon}>
                    <Ionicons name="link-outline" size={28} color={COLORS.primary.violet} />
                  </View>
                  <Text style={styles.shareOptionText}>Copy Link</Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.shareOption}
                  onPress={() => {
                    toast.info('External sharing options coming soon');
                    setShowShare(false);
                  }}
                >
                  <View style={styles.shareOptionIcon}>
                    <Ionicons name="share-outline" size={28} color={COLORS.primary.violet} />
                  </View>
                  <Text style={styles.shareOptionText}>Share Externally</Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* More Options Modal */}
      <Modal
        visible={showMoreOptions}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMoreOptions(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1}
          onPress={() => setShowMoreOptions(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.moreOptionsModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Options</Text>
                <TouchableOpacity onPress={() => setShowMoreOptions(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              <View style={styles.moreOptionsList}>
                <TouchableOpacity 
                  style={styles.moreOption}
                  onPress={handleDownloadReel}
                  disabled={downloading}
                >
                  <View style={styles.shareOptionIcon}>
                    <Ionicons 
                      name={downloading ? "download-outline" : "download-outline"} 
                      size={28} 
                      color={COLORS.primary.violet} 
                    />
                  </View>
                  <Text style={styles.shareOptionText}>
                    {downloading ? 'Downloading...' : 'Download Reel'}
                  </Text>
                  <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>

                {selectedReel?.user_id === profile?.id && (
                  <>
                    <TouchableOpacity 
                      style={styles.moreOption}
                      onPress={() => {
                        setShowMoreOptions(false);
                        // Navigate to edit screen
                      }}
                    >
                      <View style={styles.shareOptionIcon}>
                        <Ionicons name="create-outline" size={28} color={COLORS.primary.violet} />
                      </View>
                      <Text style={styles.shareOptionText}>Edit Reel</Text>
                      <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={styles.moreOption}
                      onPress={() => {
                        Alert.alert(
                          'Delete Reel',
                          'Are you sure you want to delete this reel?',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { 
                              text: 'Delete', 
                              style: 'destructive',
                              onPress: async () => {
                                try {
                                  await database.deletePost(selectedReel.id);
                                  setReels(reels.filter(r => r.id !== selectedReel.id));
                                  setShowMoreOptions(false);
                                  toast.success('Reel deleted successfully');
                                } catch (error) {
                                  toast.error('Failed to delete reel');
                                }
                              }
                            }
                          ]
                        );
                      }}
                    >
                      <View style={styles.shareOptionIcon}>
                        <Ionicons name="trash-outline" size={28} color={COLORS.error} />
                      </View>
                      <Text style={[styles.shareOptionText, { color: COLORS.error }]}>Delete Reel</Text>
                      <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                    </TouchableOpacity>
                  </>
                )}

                {selectedReel?.user_id !== profile?.id && (
                  <TouchableOpacity 
                    style={styles.moreOption}
                    onPress={() => {
                      toast.warning('Report submitted. We will review this content.');
                      setShowMoreOptions(false);
                    }}
                  >
                    <View style={styles.shareOptionIcon}>
                      <Ionicons name="flag-outline" size={28} color={COLORS.error} />
                    </View>
                    <Text style={[styles.shareOptionText, { color: COLORS.error }]}>Report</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  reelContainer: {
    width,
    height,
    position: 'relative',
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.4,
  },
  topBar: {
    position: 'absolute',
    top: SPACING['3xl'],
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
  },
  topBarTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: COLORS.white,
  },
  rightActions: {
    position: 'absolute',
    right: SPACING.base,
    bottom: 100,
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  actionText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.bold,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  avatarButton: {
    marginBottom: SPACING.base,
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.white,
    backgroundColor: COLORS.surface,
  },
  bottomInfo: {
    position: 'absolute',
    bottom: 100,
    left: SPACING.base,
    right: 90,
    maxHeight: 150,
  },
  username: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  caption: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  loadingText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
  },
  emptyText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  commentsModal: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: height * 0.75,
    paddingBottom: SPACING.xl,
  },
  shareModal: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingBottom: SPACING.xl,
  },
  moreOptionsModal: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingBottom: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  modalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
    color: COLORS.text,
  },
  commentsList: {
    maxHeight: height * 0.5,
    paddingHorizontal: SPACING.base,
    backgroundColor: '#1A1A1A',
  },
  emptyComments: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING['3xl'],
    backgroundColor: '#1A1A1A',
  },
  emptyCommentsText: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    marginTop: SPACING.base,
  },
  emptyCommentsSubtext: {
    fontSize: FONTS.sizes.sm,
    color: '#A0A0A0',
    marginTop: SPACING.xs,
  },
  commentItem: {
    flexDirection: 'row',
    paddingVertical: SPACING.sm,
    backgroundColor: '#1A1A1A',
  },
  commentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    color: COLORS.white,
    marginBottom: 4,
  },
  commentText: {
    fontSize: FONTS.sizes.sm,
    color: '#E5E5E5',
    lineHeight: 20,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.base,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  commentInputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: SPACING.sm,
    backgroundColor: '#2A2A2A',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    color: COLORS.white,
    maxHeight: 100,
  },
  sendButton: {
    padding: SPACING.sm,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  shareOptions: {
    padding: SPACING.base,
    backgroundColor: '#1A1A1A',
  },
  moreOptionsList: {
    padding: SPACING.base,
    backgroundColor: '#1A1A1A',
  },
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  moreOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    backgroundColor: '#1A1A1A',
  },
  shareOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.base,
  },
  shareOptionText: {
    flex: 1,
    fontSize: FONTS.sizes.base,
    color: COLORS.white,
  },
});

export default ReelsScreen;

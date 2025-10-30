import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  FlatList,
  Alert,
  Animated,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { database } from '../services/supabase';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { getAvatarUrl } from '../utils/avatar';

const { width, height } = Dimensions.get('window');

const StoryViewerScreen = ({ navigation, route }) => {
  const { stories, initialIndex = 0, userId } = route.params;
  const { profile } = useAuth();

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [viewersCount, setViewersCount] = useState(0);
  const [showViewers, setShowViewers] = useState(false);
  const [viewers, setViewers] = useState([]);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);
  const currentStory = stories[currentIndex];
  const isOwnStory = currentStory?.user_id === profile?.id;

  useEffect(() => {
    if (currentStory) {
      recordView();
      checkLikeStatus();
      loadViewers();
      startProgress();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [currentIndex]);

  const recordView = async () => {
    if (isOwnStory) return; // Don't record view for own story

    try {
      await database.viewStory(currentStory.id, profile.id);
    } catch (error) {
      console.error('Record view error:', error);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const { data } = await database.isStoryLiked(currentStory.id, profile.id);
      setIsLiked(data || false);
    } catch (error) {
      console.error('Check like status error:', error);
    }
  };

  const loadViewers = async () => {
    if (!isOwnStory) return;

    try {
      const { data, error } = await database.getStoryViewers(currentStory.id);
      if (error) throw error;
      setViewers(data || []);
      setViewersCount(data?.length || 0);
    } catch (error) {
      console.error('Load viewers error:', error);
    }
  };

  const startProgress = () => {
    const duration = currentStory.media_type === 'image' 
      ? (currentStory.duration || 5) * 1000
      : (currentStory.duration || 15) * 1000;

    progressAnim.setValue(0);
    
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: duration,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished && !isPaused) {
        handleNext();
      }
    });
  };

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setProgress(0);
    } else {
      navigation.goBack();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setProgress(0);
    }
  };

  const handleLike = async () => {
    try {
      if (isLiked) {
        await database.unlikeStory(currentStory.id, profile.id);
        setIsLiked(false);
      } else {
        await database.likeStory(currentStory.id, profile.id);
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;

    try {
      await database.replyToStory(currentStory.id, profile.id, replyText.trim());
      
      Alert.alert('Reply Sent', 'Your message has been sent to the user');
      setReplyText('');
      setShowReplyInput(false);
    } catch (error) {
      console.error('Reply error:', error);
      Alert.alert('Error', 'Failed to send reply');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Story',
      'Are you sure you want to delete this story?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await database.deleteStory(currentStory.id);
              if (stories.length === 1) {
                navigation.goBack();
              } else {
                handleNext();
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete story');
            }
          },
        },
      ]
    );
  };

  const renderViewer = ({ item }) => (
    <TouchableOpacity
      style={styles.viewerItem}
      onPress={() => {
        setShowViewers(false);
        navigation.navigate('UserProfile', { userId: item.viewer_id });
      }}
    >
      <Image
        source={{ uri: getAvatarUrl(item.users?.avatar_url) }}
        style={styles.viewerAvatar}
      />
      <View style={styles.viewerInfo}>
        <Text style={styles.viewerName}>{item.users?.username}</Text>
        <Text style={styles.viewerTime}>
          {new Date(item.viewed_at).toLocaleTimeString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Story Media */}
      <View style={styles.storyContainer}>
        {currentStory.media_type === 'image' ? (
          <Image
            source={{ uri: currentStory.media_url }}
            style={styles.media}
            resizeMode="cover"
          />
        ) : (
          <Video
            source={{ uri: currentStory.media_url }}
            style={styles.media}
            resizeMode="cover"
            shouldPlay={!isPaused}
            isLooping={false}
            onPlaybackStatusUpdate={(status) => {
              if (status.didJustFinish) {
                handleNext();
              }
            }}
          />
        )}

        {/* Background Color Overlay */}
        {currentStory.background_color && (
          <View
            style={[
              styles.backgroundOverlay,
              { backgroundColor: currentStory.background_color + '80' },
            ]}
          />
        )}

        {/* Story Text */}
        {currentStory.text_content && (
          <View
            style={[
              styles.textContainer,
              currentStory.text_position && {
                left: currentStory.text_position.x,
                top: currentStory.text_position.y,
              },
            ]}
          >
            <Text
              style={[
                styles.storyText,
                { color: currentStory.text_color || '#FFFFFF' },
              ]}
            >
              {currentStory.text_content}
            </Text>
          </View>
        )}

        {/* Touch zones for navigation */}
        <TouchableOpacity
          style={styles.leftZone}
          activeOpacity={1}
          onPress={handlePrevious}
        />
        <TouchableOpacity
          style={styles.rightZone}
          activeOpacity={1}
          onPress={handleNext}
        />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        {stories.map((_, index) => (
          <View key={index} style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width:
                    index < currentIndex
                      ? '100%'
                      : index === currentIndex
                      ? progressAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        })
                      : '0%',
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Image
            source={{
              uri: getAvatarUrl(currentStory.users?.avatar_url),
            }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.username}>{currentStory.users?.username}</Text>
            <Text style={styles.time}>
              {new Date(currentStory.created_at).toLocaleTimeString()}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {isOwnStory && (
            <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
              <Ionicons name="trash-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
            <Ionicons name="close" size={28} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Actions */}
      {!showReplyInput && (
        <View style={styles.bottomActions}>
          {isOwnStory ? (
            <TouchableOpacity
              style={styles.viewsButton}
              onPress={() => setShowViewers(true)}
            >
              <Ionicons name="eye-outline" size={24} color={COLORS.white} />
              <Text style={styles.viewsText}>{viewersCount} views</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.replyButton}
                onPress={() => setShowReplyInput(true)}
              >
                <Ionicons name="paper-plane-outline" size={20} color={COLORS.white} />
                <Text style={styles.replyButtonText}>Send Message</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleLike} style={styles.likeButton}>
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={28}
                  color={isLiked ? COLORS.error : COLORS.white}
                />
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {/* Reply Input */}
      {showReplyInput && (
        <View style={styles.replyContainer}>
          <TextInput
            style={styles.replyInput}
            placeholder="Send a message..."
            placeholderTextColor={COLORS.gray[500]}
            value={replyText}
            onChangeText={setReplyText}
            autoFocus
          />
          <TouchableOpacity onPress={handleReply} style={styles.sendButton}>
            <LinearGradient
              colors={COLORS.gradients.primary}
              style={styles.sendGradient}
            >
              <Ionicons name="send" size={20} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowReplyInput(false)}
            style={styles.cancelButton}
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      )}

      {/* Viewers Modal */}
      {showViewers && (
        <View style={styles.viewersModal}>
          <View style={styles.viewersHeader}>
            <Text style={styles.viewersTitle}>Viewers ({viewersCount})</Text>
            <TouchableOpacity onPress={() => setShowViewers(false)}>
              <Ionicons name="close" size={28} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={viewers}
            renderItem={renderViewer}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.viewersList}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  storyContainer: {
    flex: 1,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  textContainer: {
    position: 'absolute',
    padding: SPACING.md,
    maxWidth: width - 40,
  },
  storyText: {
    fontSize: 28,
    fontWeight: FONTS.weights.bold,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  leftZone: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '30%',
  },
  rightZone: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '70%',
  },
  progressContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: SPACING.sm,
    gap: 4,
  },
  progressBar: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.white,
  },
  header: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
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
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  username: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  time: {
    color: COLORS.gray[400],
    fontSize: FONTS.sizes.xs,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    gap: SPACING.sm,
  },
  replyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
  },
  replyButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.medium,
  },
  likeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
  },
  viewsText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.medium,
  },
  replyContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    gap: SPACING.sm,
  },
  replyInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: COLORS.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.full,
    fontSize: FONTS.sizes.base,
  },
  sendButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  sendGradient: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewersModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.6,
    backgroundColor: COLORS.dark.card,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  viewersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  viewersTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
  },
  viewersList: {
    padding: SPACING.base,
  },
  viewerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  viewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.md,
  },
  viewerInfo: {
    flex: 1,
  },
  viewerName: {
    color: COLORS.white,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.medium,
  },
  viewerTime: {
    color: COLORS.gray[500],
    fontSize: FONTS.sizes.sm,
  },
});

export default StoryViewerScreen;

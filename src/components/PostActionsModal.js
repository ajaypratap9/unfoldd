import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Share,
  Alert,
  Clipboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database } from '../services/supabase';

const PostActionsModal = ({ visible, onClose, post, currentUserId, onAction }) => {
  const isOwnPost = post?.user_id === currentUserId;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this post on Unfoldd: https://unfoldd.app/post/${post.id}`,
      });
      onClose();
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleCopyLink = () => {
    Clipboard.setString(`https://unfoldd.app/post/${post.id}`);
    Alert.alert('Link Copied', 'Post link copied to clipboard');
    onClose();
  };

  const handleHidePost = async () => {
    try {
      const { error } = await database.hidePost(post.id, currentUserId);
      if (error) throw error;
      Alert.alert('Success', 'Post hidden from your feed');
      onAction?.('hidden');
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to hide post');
    }
  };

  const handleArchivePost = async () => {
    Alert.alert(
      'Archive Post',
      'Your post will be hidden from your profile. You can restore it within 30 days.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await database.archivePost(post.id);
              if (error) throw error;
              Alert.alert('Success', 'Post archived successfully');
              onAction?.('archived');
              onClose();
            } catch (error) {
              Alert.alert('Error', 'Failed to archive post');
            }
          },
        },
      ]
    );
  };

  const handleDeletePost = async () => {
    Alert.alert(
      'Delete Post',
      'This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await database.deletePost(post.id);
              if (error) throw error;
              Alert.alert('Success', 'Post deleted successfully');
              onAction?.('deleted');
              onClose();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  const ActionButton = ({ icon, title, onPress, danger }) => (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <Ionicons
        name={icon}
        size={24}
        color={danger ? COLORS.error : COLORS.white}
      />
      <Text style={[styles.actionText, danger && styles.dangerText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.container}>
          <View style={styles.handle} />

          {/* Own Post Actions */}
          {isOwnPost ? (
            <>
              <ActionButton
                icon="copy-outline"
                title="Copy Link"
                onPress={handleCopyLink}
              />
              <ActionButton
                icon="archive-outline"
                title="Archive"
                onPress={handleArchivePost}
              />
              <ActionButton
                icon="trash-outline"
                title="Delete"
                onPress={handleDeletePost}
                danger
              />
            </>
          ) : (
            <>
              <ActionButton
                icon="eye-off-outline"
                title="Hide Post"
                onPress={handleHidePost}
              />
              <ActionButton
                icon="copy-outline"
                title="Copy Link"
                onPress={handleCopyLink}
              />
              <ActionButton
                icon="share-outline"
                title="Share"
                onPress={handleShare}
              />
            </>
          )}

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const SharePostModal = ({ visible, onClose, post, currentUserId }) => {
  const [sharing, setSharing] = useState(false);

  const handleShareToStory = async () => {
    try {
      setSharing(true);
      const { error } = await database.sharePostToStory(post.id, currentUserId, post);
      if (error) throw error;
      Alert.alert('Success', 'Post shared to your story!');
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to share post to story');
    } finally {
      setSharing(false);
    }
  };

  const handleCopyLink = () => {
    Clipboard.setString(`https://unfoldd.app/post/${post.id}`);
    Alert.alert('Link Copied', 'Post link copied to clipboard');
    onClose();
  };

  const handleShareExternal = async () => {
    try {
      await Share.share({
        message: `Check out this post on Unfoldd: https://unfoldd.app/post/${post.id}`,
      });
      onClose();
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const ActionButton = ({ icon, title, onPress }) => (
    <TouchableOpacity style={styles.shareButton} onPress={onPress}>
      <View style={styles.shareIconContainer}>
        <Ionicons name={icon} size={28} color={COLORS.white} />
      </View>
      <Text style={styles.shareButtonText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.container}>
          <View style={styles.handle} />
          <Text style={styles.title}>Share Post</Text>

          <View style={styles.shareGrid}>
            <ActionButton
              icon="add-circle-outline"
              title="Add to Story"
              onPress={handleShareToStory}
            />
            <ActionButton
              icon="paper-plane-outline"
              title="Send in DM"
              onPress={() => {
                onClose();
                // Navigate to message screen
              }}
            />
            <ActionButton
              icon="copy-outline"
              title="Copy Link"
              onPress={handleCopyLink}
            />
            <ActionButton
              icon="share-social-outline"
              title="Share"
              onPress={handleShareExternal}
            />
          </View>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: COLORS.dark.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.gray[600],
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  actionText: {
    fontSize: 16,
    color: COLORS.white,
    marginLeft: 16,
  },
  dangerText: {
    color: COLORS.error,
  },
  shareGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-around',
  },
  shareButton: {
    alignItems: 'center',
    width: '25%',
    marginBottom: 24,
  },
  shareIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.gray[800],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shareButtonText: {
    fontSize: 12,
    color: COLORS.white,
    textAlign: 'center',
  },
  cancelButton: {
    marginHorizontal: 24,
    marginTop: 8,
    paddingVertical: 14,
    backgroundColor: COLORS.gray[800],
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export { PostActionsModal, SharePostModal };

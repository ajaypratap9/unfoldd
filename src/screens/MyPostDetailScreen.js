import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { database } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { PostCard } from '../components';
import { getAvatarUrl } from '../utils/avatar';

const MyPostDetailScreen = ({ route, navigation }) => {
  const { postId } = route.params || {};
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [commentLikes, setCommentLikes] = useState({});
  const { profile } = useAuth();

  useEffect(() => {
    if (postId) {
      loadPost();
      loadComments();
    } else {
      setLoading(false);
    }
  }, [postId]);

  const loadPost = async () => {
    if (!postId) return;
    
    try {
      const { data, error } = await database.getPostById(postId);
      if (error) throw error;
      
      console.log('Loaded post:', data); // Debug log
      setPost(data);
    } catch (error) {
      console.error('Error loading post:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    if (!postId) return;
    
    try {
      const { data, error } = await database.getComments(postId);
      if (error) throw error;
      setComments(data || []);
      
      // Initialize comment likes state
      const likes = {};
      data?.forEach(comment => {
        likes[comment.id] = false;
      });
      setCommentLikes(likes);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || submitting) return;

    try {
      setSubmitting(true);
      const { data, error } = await database.addComment(postId, profile.id, commentText.trim());
      
      if (error) throw error;
      
      setComments([data, ...comments]);
      setCommentText('');
      setReplyTo(null);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = (commentId) => {
    setCommentLikes(prev => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handleReply = (comment) => {
    setReplyTo(comment);
    setCommentText(`@${comment.user?.username} `);
  };

  const handleEditPost = () => {
    navigation.navigate('EditPost', { postId, post });
  };

  const handleArchivePost = () => {
    Alert.alert(
      'Archive Post',
      'Your post will be hidden from your profile and the platform. You can restore it within 30 days from the Archive screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await database.archivePost(postId);
              if (error) throw error;
              Alert.alert('Success', 'Post archived successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to archive post');
            }
          },
        },
      ]
    );
  };

  const handleDeletePost = () => {
    Alert.alert(
      'Delete Post',
      'This will permanently delete your post. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await database.deletePost(postId);
              if (error) throw error;
              Alert.alert('Success', 'Post deleted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  const renderComment = ({ item }) => (
    <View style={styles.commentContainer}>
      <Image
        source={{ uri: getAvatarUrl(item.user?.avatar_url) }}
        style={styles.commentAvatar}
      />
      <View style={styles.commentContent}>
        <Text style={styles.commentText}>
          <Text style={styles.commentUsername}>{item.user?.username} </Text>
          {item.text}
        </Text>
        <View style={styles.commentFooter}>
          <Text style={styles.commentTime}>{formatTime(item.created_at)}</Text>
          <TouchableOpacity onPress={() => handleReply(item)}>
            <Text style={styles.replyButton}>Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.likeButton}
        onPress={() => handleLikeComment(item.id)}
      >
        <Ionicons 
          name={commentLikes[item.id] ? 'heart' : 'heart-outline'} 
          size={16} 
          color={commentLikes[item.id] ? COLORS.error : COLORS.gray[400]} 
        />
      </TouchableOpacity>
    </View>
  );

  const formatTime = (timestamp) => {
    const now = new Date();
    const commentDate = new Date(timestamp);
    const diffInSeconds = Math.floor((now - commentDate) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)}w`;
    
    return commentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary.violet} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Post not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post</Text>
        <TouchableOpacity onPress={() => setShowOptions(!showOptions)} style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Options Menu */}
      {showOptions && (
        <View style={styles.optionsMenu}>
          <TouchableOpacity style={styles.optionItem} onPress={handleEditPost}>
            <Ionicons name="create-outline" size={22} color={COLORS.white} />
            <Text style={styles.optionText}>Edit Post</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionItem} onPress={handleArchivePost}>
            <Ionicons name="archive-outline" size={22} color={COLORS.white} />
            <Text style={styles.optionText}>Archive</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionItem} onPress={handleDeletePost}>
            <Ionicons name="trash-outline" size={22} color={COLORS.error} />
            <Text style={[styles.optionText, styles.dangerText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={comments}
        renderItem={renderComment}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <PostCard
            post={post}
            currentUserId={profile?.id}
            onNavigateToProfile={(userId) => navigation.navigate('UserProfile', { userId })}
            onNavigateToPost={() => {}}
          />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyComments}>
            <Text style={styles.emptyText}>No comments yet</Text>
            <Text style={styles.emptySubtext}>Be the first to comment</Text>
          </View>
        }
      />

      {/* Comment Input */}
      <View style={styles.inputContainer}>
        {replyTo && (
          <View style={styles.replyingTo}>
            <Text style={styles.replyingToText}>
              Replying to @{replyTo.user?.username}
            </Text>
            <TouchableOpacity onPress={() => { setReplyTo(null); setCommentText(''); }}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray[400]} />
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.inputRow}>
          <Image
            source={{ uri: getAvatarUrl(profile?.avatar_url) }}
            style={styles.inputAvatar}
          />
          <TextInput
            style={styles.input}
            placeholder={replyTo ? `Reply to @${replyTo.user?.username}...` : "Add a comment..."}
            placeholderTextColor={COLORS.gray[500]}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSubmitComment}
            disabled={!commentText.trim() || submitting}
          >
            <Text
              style={[
                styles.postButton,
                (!commentText.trim() || submitting) && styles.postButtonDisabled,
              ]}
            >
              {submitting ? 'Posting...' : 'Post'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.black,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.black,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.gray[400],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  moreButton: {
    padding: 8,
  },
  optionsMenu: {
    backgroundColor: COLORS.dark.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark.border,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.white,
    marginLeft: 14,
    fontWeight: '500',
  },
  dangerText: {
    color: COLORS.error,
  },
  listContent: {
    paddingBottom: 20,
  },
  commentContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    backgroundColor: COLORS.gray[800],
  },
  commentContent: {
    flex: 1,
  },
  commentText: {
    fontSize: 14,
    color: COLORS.white,
    lineHeight: 18,
  },
  commentUsername: {
    fontWeight: '600',
  },
  commentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  commentTime: {
    fontSize: 12,
    color: COLORS.gray[500],
    marginRight: 16,
  },
  replyButton: {
    fontSize: 12,
    color: COLORS.gray[400],
    fontWeight: '600',
  },
  likeButton: {
    padding: 4,
  },
  emptyComments: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray[400],
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.dark.border,
    backgroundColor: COLORS.black,
  },
  replyingTo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: COLORS.dark.card,
    borderRadius: 8,
    marginBottom: 8,
  },
  replyingToText: {
    fontSize: 12,
    color: COLORS.primary.violet,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    backgroundColor: COLORS.gray[800],
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.white,
    maxHeight: 80,
    paddingVertical: 8,
  },
  postButton: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary.violet,
    marginLeft: 12,
  },
  postButtonDisabled: {
    opacity: 0.3,
  },
});

export default MyPostDetailScreen;
